from slowapi import Limiter
from slowapi.util import get_remote_address

from app.dependencies import user_rate_limit_key


limiter = Limiter(key_func=get_remote_address)
