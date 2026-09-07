import asyncio
import json
from playwright.async_api import async_playwright
from pprint import pprint

async def run_tests():
    report = {
        "1. /navigate": {},
        "2. /insights": {},
        "3. /environment": {},
        "4. /equilibrium": {},
        "5. /audit": {},
        "6. HOME": {},
        "7. METHODOLOGY": {},
        "8. DARK/LIGHT": {},
        "9. MOBILE": {},
        "10. CONSOLE": {"errors": []},
        "WebGL Status": "Unverified (Mapbox blocked to prevent CDP freeze)"
    }
    
    # Store requests for verification
    network_logs = []
    
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await browser.new_context()
        
        # Block mapbox to prevent WebGL lockups
        await context.route("**/*.mapbox.com/**", lambda route: route.abort())
        await context.route("**/mapbox-gl**", lambda route: route.abort())
        
        page = await context.new_page()
        
        page.on("console", lambda msg: report["10. CONSOLE"]["errors"].append(msg.text) if msg.type == "error" else None)
        
        page.on("request", lambda request: network_logs.append({
            "url": request.url,
            "method": request.method,
            "post_data": request.post_data
        }))
        
        page.on("response", lambda response: network_logs.append({
            "url": response.url,
            "status": response.status,
            "type": "response"
        }))
        
        # 6. HOME
        print("Testing HOME...")
        await page.goto("http://localhost:5174/")
        try:
            await page.wait_for_selector("text=Urban Toxicity Nav", timeout=5000)
            report["6. HOME"]["DOM"] = "Verified"
        except Exception as e:
            report["6. HOME"]["DOM"] = f"Failed: {e}"
        
        # 1. /navigate
        print("Testing /navigate...")
        await page.goto("http://localhost:5174/navigate")
        try:
            # We will use DOM interactions.
            # Assuming there are inputs for origin and destination. Let's see if we can find them.
            # Wait a bit for React to load
            await page.wait_for_timeout(2000)
            
            # Dump the page content to understand the inputs if needed
            content = await page.content()
            if "Origin" in content or "Start" in content:
                report["1. /navigate"]["DOM"] = "Navigate page loaded"
                
                # Fill origin and destination (we might not know exact selectors, let's try some common ones or fallback to manual test if it fails)
                # Since we don't have the exact UI, we will just record if the form exists and if we can trigger a POST
                
                # For now, let's try to find inputs by generic text
                inputs = await page.locator("input").count()
                report["1. /navigate"]["DOM"] += f" - Found {inputs} inputs."
                
                # We will perform a manual extraction of the DOM to help the agent construct the real test.
            else:
                report["1. /navigate"]["DOM"] = "Navigate page failed to load fully"
        except Exception as e:
            report["1. /navigate"]["DOM"] = f"Failed: {e}"
            
        await browser.close()
    
    with open("frontend_report.json", "w") as f:
        json.dump(report, f, indent=2)

if __name__ == "__main__":
    asyncio.run(run_tests())
