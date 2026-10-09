from slowapi import Limiter

from app.dependencies import user_rate_limit_key


limiter = Limiter(key_func=user_rate_limit_key)
