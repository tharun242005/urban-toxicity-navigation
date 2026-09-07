import asyncio
import json
from playwright.async_api import async_playwright

async def run_network_tests():
    report = {
        "localhost:8000": {},
        "127.0.0.1:8000": {},
        "Console": []
    }
    
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await browser.new_context()
        page = await context.new_page()
        
        page.on("console", lambda msg: report["Console"].append(f"{msg.type}: {msg.text}"))
        
        try:
            await page.goto("http://127.0.0.1:5173/")
            await page.wait_for_timeout(2000)
            
            # Test localhost
            res_local = await page.evaluate('''async () => {
                try {
                    const r = await fetch("http://localhost:8000/health");
                    return { status: r.status, ok: r.ok };
                } catch (e) {
                    return { error: e.message };
                }
            }''')
            report["localhost:8000"] = res_local
            
            # Test 127.0.0.1
            res_127 = await page.evaluate('''async () => {
                try {
                    const r = await fetch("http://127.0.0.1:8000/health");
                    return { status: r.status, ok: r.ok };
                } catch (e) {
                    return { error: e.message };
                }
            }''')
            report["127.0.0.1:8000"] = res_127
            
        except Exception as e:
            report["error"] = str(e)
            
        await browser.close()
        
    print(json.dumps(report, indent=2))

if __name__ == "__main__":
    asyncio.run(run_network_tests())
