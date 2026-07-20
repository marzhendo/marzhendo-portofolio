
from fastapi import FastAPI, APIRouter, Request
from slowapi import Limiter
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from fastapi.responses import JSONResponse
from pydantic import BaseModel
import asyncio
import httpx

class CopywriterRequest(BaseModel):
    product_name: str

limiter = Limiter(key_func=get_remote_address)
app = FastAPI()
app.state.limiter = limiter

@app.exception_handler(RateLimitExceeded)
async def handler(req, exc):
    return JSONResponse(status_code=429, content={'error': 'limited'})

router = APIRouter()

@router.post('/copywriter')
@limiter.limit('2/minute')
def copywriter(request: Request, req: CopywriterRequest):
    return {'ok': True}

app.include_router(router, prefix='/api')

async def run_test():
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url='http://test') as client:
        for _ in range(4):
            r = await client.post('/api/copywriter', json={'product_name': 'test'})
            print(r.status_code)

if __name__ == '__main__':
    asyncio.run(run_test())
