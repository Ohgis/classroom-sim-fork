const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');

const ARTIFACT_DIR = '/Users/ishiguroyasuo/.gemini/antigravity/brain/f35cfa81-a2f7-44b7-9b6f-e684ff6a6200';

async function main() {
    console.log('Starting Next.js server...');
    const server = spawn('npm', ['run', 'dev'], {
        cwd: '/Users/ishiguroyasuo/Desktop/開発用フォルダー/試作用',
        stdio: 'pipe'
    });

    // Wait a bit for server to start
    await new Promise(r => setTimeout(r, 6000));

    console.log('Launching browser...');
    const browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });

    console.log('Navigating to app...');
    await page.goto('http://localhost:3000');
    // Wait for the app to load
    await page.waitForTimeout(2000);

    // 1. Initial State (Home)
    console.log('Taking screenshot Step 1...');
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'step1_home.png') });

    // 2. Generate Classroom
    console.log('Generating classroom...');
    await page.click('button:has-text("学級を生成")');
    await page.waitForTimeout(2000); // wait for animation

    console.log('Taking screenshot Step 2...');
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'step2_classroom.png') });

    // 3. Start Simulation
    console.log('Starting simulation...');
    await page.click('button:has-text("シミュレーション開始")');
    await page.waitForTimeout(4000); // wait for some events to generate

    console.log('Taking screenshot Step 3...');
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'step3_simulation.png') });

    // 4. Incident Detail
    console.log('Opening incident detail...');
    // Click on the first event in the timeline
    const timelineEvents = await page.$$('.cursor-pointer.p-3.rounded-lg.border');
    if (timelineEvents.length > 0) {
        await timelineEvents[0].click();
        await page.waitForTimeout(1000);
        console.log('Taking screenshot Step 4...');
        await page.screenshot({ path: path.join(ARTIFACT_DIR, 'step4_trouble_detail.png') });
    }

    await browser.close();
    server.kill();
    console.log('Done!');
}

main().catch(err => {
    console.error(err);
    process.exit(1);
});
