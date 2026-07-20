
from fastapi import FastAPI, APIRouter, Request
from slowapi import Limiter
from slowapi.util import get_remote_address
from slowapi.middleware import SlowAPIMiddleware
from slowapi.errors import RateLimitExceeded
from fastapi.responses import JSONResponse
import asyncio
import httpx

limiter = Limiter(key_func=get_remote_address)
app = FastAPI()
app.state.limiter = limiter
app.add_middleware(SlowAPIMiddleware)

@app.exception_handler(RateLimitExceeded)
async def handler(req, exc):
    return JSONResponse(status_code=429, content={'error': 'limited'})

router = APIRouter()

@router.get('/test')
@limiter.limit('2/minute')
async def test(request: Request):
    return {'ok': True}

app.include_router(router, prefix='/api')

async def run_test():
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url='http://test') as client:
        for _ in range(4):
            r = await client.get('/api/test')
            print(r.status_code)

if __name__ == '__main__':
    asyncio.run(run_test())
