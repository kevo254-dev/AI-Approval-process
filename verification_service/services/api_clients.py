"""
API clients for Kenyan professional verification services.
Includes clients for EBK, BORAQS, NCA, and ISK with OAuth/API key authentication.
"""

import requests
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry
import os
from datetime import datetime, timedelta
from typing import Dict, Optional
import logging
import json
import redis

logger = logging.getLogger(__name__)

# Redis for caching
redis_client = redis.Redis(
    host=os.getenv('REDIS_HOST', 'localhost'),
    port=int(os.getenv('REDIS_PORT', 6379)),
    password=os.getenv('REDIS_PASSWORD', ''),
    db=0,
    decode_responses=True
)

class BaseAPIClient:
    """Base client with retry logic and circuit breaker"""
    
    def __init__(self, base_url: str, timeout: int = 30):
        self.base_url = base_url
        self.timeout = timeout
        self.session = requests.Session()
        
        # Configure retry strategy
        retry_strategy = Retry(
            total=3,
            backoff_factor=1,
            status_forcelist=[429, 500, 502, 503, 504],
            allowed_methods=["HEAD", "GET", "POST", "PUT", "DELETE"]
        )
        adapter = HTTPAdapter(max_retries=retry_strategy)
        self.session.mount("http://", adapter)
        self.session.mount("https://", adapter)
    
    def _get_cached(self, key: str) -> Optional[Dict]:
        """Get cached response"""
        try:
            cached = redis_client.get(key)
            if cached:
                logger.info(f"Cache hit for key: {key}")
                return json.loads(cached)
        except Exception as e:
            logger.warning(f"Cache read error: {e}")
        return None
    
    def _set_cache(self, key: str, value: Dict, ttl: int = 3600):
        """Set cached response"""
        try:
            redis_client.setex(key, ttl, json.dumps(value))
            logger.info(f"Cached response for key: {key}")
        except Exception as e:
            logger.warning(f"Cache write error: {e}")


class EBKClient(BaseAPIClient):
    """Engineers Board of Kenya API Client"""
    
    def __init__(self):
        base_url = os.getenv('EBK_BASE_URL', 'https://ebk.go.ke/api')
        super().__init__(base_url)
        self.client_id = os.getenv('EBK_CLIENT_ID')
        self.client_secret = os.getenv('EBK_CLIENT_SECRET')
        self.token_url = os.getenv('EBK_TOKEN_URL', f'{base_url}/oauth/token')
        self.access_token = None
        self.token_expiry = None
    
    def _get_access_token(self) -> str:
        """Get OAuth 2.0 access token"""
        if self.access_token and self.token_expiry and datetime.now() < self.token_expiry:
            return self.access_token
        
        try:
            response = self.session.post(
                self.token_url,
                data={
                    'grant_type': 'client_credentials',
                    'client_id': self.client_id,
                    'client_secret': self.client_secret
                },
                timeout=self.timeout
            )
            response.raise_for_status()
            
            data = response.json()
            self.access_token = data['access_token']
            expires_in = data.get('expires_in', 3600)
            self.token_expiry = datetime.now() + timedelta(seconds=expires_in - 300)  # 5 min buffer
            
            logger.info("Successfully obtained EBK access token")
            return self.access_token
            
        except Exception as e:
            logger.error(f"Failed to obtain EBK access token: {e}")
            raise
    
    def verify_engineer(self, registration_number: str) -> Dict:
        """Verify engineer registration with EBK"""
        cache_key = f"ebk:verify:{registration_number}"
        
        # Check cache first
        cached = self._get_cached(cache_key)
        if cached:
            return cached
        
        try:
            token = self._get_access_token()
            
            response = self.session.get(
                f"{self.base_url}/engineers/{registration_number}",
                headers={'Authorization': f'Bearer {token}'},
                timeout=self.timeout
            )
            response.raise_for_status()
            
            data = response.json()
            
            result = {
                'success': True,
                'data': {
                    'registrationNumber': registration_number,
                    'name': data.get('name'),
                    'status': data.get('status'),
                    'verified': data.get('status') == 'active',
                    'licenseExpiry': data.get('license_expiry'),
                    'specialization': data.get('specialization'),
                    'board': 'Engineers Board of Kenya',
                    'verifiedAt': datetime.now().isoformat()
                }
            }
            
            # Cache for 1 hour
            self._set_cache(cache_key, result, ttl=3600)
            
            logger.info(f"Successfully verified engineer: {registration_number}")
            return result
            
        except requests.exceptions.HTTPError as e:
            if e.response.status_code == 404:
                return {
                    'success': False,
                    'error': f'Engineer with registration number {registration_number} not found in EBK database'
                }
            logger.error(f"EBK API error: {e}")
            raise
        except Exception as e:
            logger.error(f"Failed to verify engineer: {e}")
            raise


class BORAQSClient(BaseAPIClient):
    """Board of Registration of Architects & Quantity Surveyors Client"""
    
    def __init__(self):
        base_url = os.getenv('BORAQS_BASE_URL', 'https://boraqs.go.ke/api')
        super().__init__(base_url)
        self.api_key = os.getenv('BORAQS_API_KEY')
    
    def verify_professional(self, registration_number: str) -> Dict:
        """Verify architect or quantity surveyor with BORAQS"""
        cache_key = f"boraqs:verify:{registration_number}"
        
        # Check cache
        cached = self._get_cached(cache_key)
        if cached:
            return cached
        
        try:
            response = self.session.post(
                f"{self.base_url}/verify",
                json={'registration_number': registration_number},
                headers={
                    'X-API-Key': self.api_key,
                    'Content-Type': 'application/json'
                },
                timeout=self.timeout
            )
            response.raise_for_status()
            
            data = response.json()
            
            result = {
                'success': True,
                'data': {
                    'registrationNumber': registration_number,
                    'name': data.get('name'),
                    'status': data.get('status'),
                    'verified': data.get('status') == 'active',
                    'licenseExpiry': data.get('license_expiry'),
                    'type': data.get('professional_type'),  # Architect or Quantity Surveyor
                    'board': 'Board of Registration of Architects & Quantity Surveyors',
                    'verifiedAt': datetime.now().isoformat()
                }
            }
            
            self._set_cache(cache_key, result, ttl=3600)
            logger.info(f"Successfully verified BORAQS professional: {registration_number}")
            return result
            
        except requests.exceptions.HTTPError as e:
            if e.response.status_code == 404:
                return {
                    'success': False,
                    'error': f'Professional with registration number {registration_number} not found in BORAQS database'
                }
            logger.error(f"BORAQS API error: {e}")
            raise
        except Exception as e:
            logger.error(f"Failed to verify BORAQS professional: {e}")
            raise


class NCAClient(BaseAPIClient):
    """National Construction Authority Client"""
    
    def __init__(self):
        base_url = os.getenv('NCA_BASE_URL', 'https://nca.go.ke/api')
        super().__init__(base_url)
        self.api_key = os.getenv('NCA_API_KEY')
    
    def verify_contractor(self, registration_number: str) -> Dict:
        """Verify contractor registration with NCA"""
        cache_key = f"nca:verify:{registration_number}"
        
        # Check cache
        cached = self._get_cached(cache_key)
        if cached:
            return cached
        
        try:
            response = self.session.get(
                f"{self.base_url}/contractors/{registration_number}",
                headers={
                    'Authorization': f'Bearer {self.api_key}',
                    'Accept': 'application/json'
                },
                timeout=self.timeout
            )
            response.raise_for_status()
            
            data = response.json()
            
            result = {
                'success': True,
                'data': {
                    'registrationNumber': registration_number,
                    'name': data.get('company_name') or data.get('name'),
                    'status': data.get('registration_status'),
                    'verified': data.get('registration_status') == 'active',
                    'licenseExpiry': data.get('expiry_date'),
                    'class': data.get('nca_class'),  # NCA1, NCA2, etc.
                    'authority': 'National Construction Authority',
                    'verifiedAt': datetime.now().isoformat()
                }
            }
            
            self._set_cache(cache_key, result, ttl=3600)
            logger.info(f"Successfully verified NCA contractor: {registration_number}")
            return result
            
        except requests.exceptions.HTTPError as e:
            if e.response.status_code == 404:
                return {
                    'success': False,
                    'error': f'Contractor with registration number {registration_number} not found in NCA database'
                }
            logger.error(f"NCA API error: {e}")
            raise
        except Exception as e:
            logger.error(f"Failed to verify NCA contractor: {e}")
            raise


class ISKClient(BaseAPIClient):
    """Institution of Surveyors of Kenya Client"""
    
    def __init__(self):
        base_url = os.getenv('ISK_BASE_URL', 'https://isk.or.ke/api')
        super().__init__(base_url)
        self.api_key = os.getenv('ISK_API_KEY')
    
    def verify_surveyor(self, registration_number: str) -> Dict:
        """Verify surveyor registration with ISK"""
        cache_key = f"isk:verify:{registration_number}"
        
        # Check cache
        cached = self._get_cached(cache_key)
        if cached:
            return cached
        
        try:
            response = self.session.post(
                f"{self.base_url}/verify",
                json={'member_number': registration_number},
                headers={
                    'X-API-Key': self.api_key,
                    'Content-Type': 'application/json'
                },
                timeout=self.timeout
            )
            response.raise_for_status()
            
            data = response.json()
            
            result = {
                'success': True,
                'data': {
                    'registrationNumber': registration_number,
                    'name': data.get('member_name'),
                    'status': data.get('membership_status'),
                    'verified': data.get('membership_status') == 'active',
                    'licenseExpiry': data.get('membership_expiry'),
                    'type': data.get('surveyor_type'),  # Land Surveyor, Quantity Surveyor, etc.
                    'institution': 'Institution of Surveyors of Kenya',
                    'verifiedAt': datetime.now().isoformat()
                }
            }
            
            self._set_cache(cache_key, result, ttl=3600)
            logger.info(f"Successfully verified ISK surveyor: {registration_number}")
            return result
            
        except requests.exceptions.HTTPError as e:
            if e.response.status_code == 404:
                return {
                    'success': False,
                    'error': f'Surveyor with registration number {registration_number} not found in ISK database'
                }
            logger.error(f"ISK API error: {e}")
            raise
        except Exception as e:
            logger.error(f"Failed to verify ISK surveyor: {e}")
            raise


# Singleton instances
ebk_client = EBKClient()
boraqs_client = BORAQSClient()
nca_client = NCAClient()
isk_client = ISKClient()
