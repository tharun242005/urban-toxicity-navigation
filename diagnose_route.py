import asyncio
import json
import time
from playwright.async_api import async_playwright

async def run_diagnostic():
    report = {
        "post_route_calls": [],
        "errors": []
    }
    
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await browser.new_context()
        page = await context.new_page()
        
        # Block mapbox to prevent WebGL lockups
        await context.route("**/*.mapbox.com/**", lambda route: route.abort())
        await context.route("**/mapbox-gl**", lambda route: route.abort())
        
        page.on("console", lambda msg: report["errors"].append(msg.text) if msg.type == "error" else None)
        
        # Track requests
        request_starts = {}
        
        async def on_request(request):
            if "route" in request.url and request.method == "POST":
                request_starts[request] = time.time()
                try:
                    post_data = request.post_data
                    report["post_route_calls"].append({
                        "url": request.url,
                        "payload": json.loads(post_data) if post_data else None,
                        "start_time": request_starts[request]
                    })
                except Exception as e:
                    pass
                    
        async def on_response(response):
            request = response.request
            if "route" in request.url and request.method == "POST":
                if request in request_starts:
                    duration = time.time() - request_starts[request]
                    for call in report["post_route_calls"]:
                        if call["start_time"] == request_starts[request]:
                            call["status"] = response.status
                            call["duration_sec"] = duration
                            try:
                                body = await response.json()
                                call["response_keys"] = list(body.keys()) if isinstance(body, dict) else None
                            except:
                                call["response_keys"] = "failed to parse json"
                            break

        page.on("request", on_request)
        page.on("response", on_response)
        
        try:
            print("Navigating to /navigate...")
            await page.goto("http://127.0.0.1:5173/navigate")
            await page.wait_for_timeout(2000)
            
            # Use evaluate to trigger the exact fetch the UI would do
            # Wait, the prompt says "Click: PLAN SAFER ROUTE". 
            # I will try to fill the form and click the button to see if it causes multiple POSTs or state bugs.
            print("Trying to fill form...")
            
            # Since headless Playwright won't render Mapbox, the geocoder might not work properly if it relies on map clicks.
            # But there are input fields.
            inputs = await page.locator("input[type='text']").all()
            if len(inputs) >= 2:
                # We can just simulate the fetch if clicking is too flaky, but let's see if we can trigger the UI button.
                # Let's see if there is a button with text "Plan Safer Route" (case insensitive)
                button = page.locator("button:has-text('Plan Safer Route'), button:has-text('PLAN SAFER ROUTE')")
                if await button.count() > 0:
                    # To test if clicking it without valid inputs causes an error, or if we can force the React state:
                    pass
            
            # Let's perform a direct fetch to measure backend speed, and then inspect the React code to find state bugs.
            print("Measuring backend route speed directly...")
            res = await page.evaluate('''async () => {
                const req = {
                    origin: [77.5946, 12.9716],
                    destination: [77.6100, 12.9350],
                    mode: "cyclist",
                    route_model: "stpignn"
                };
                const start = performance.now();
                const r = await fetch("http://127.0.0.1:8000/route", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(req)
                });
                const duration = performance.now() - start;
                return { status: r.status, duration_ms: duration };
            }''')
            
            report["direct_fetch"] = res
            
        except Exception as e:
            report["diagnostic_error"] = str(e)
            
        await browser.close()
        
    print(json.dumps(report, indent=2))

if __name__ == "__main__":
    asyncio.run(run_diagnostic())
