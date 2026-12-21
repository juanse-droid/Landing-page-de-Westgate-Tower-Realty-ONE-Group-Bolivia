import sys, subprocess, os, asyncio, json
from playwright.async_api import async_playwright
HERE=os.path.dirname(os.path.abspath(__file__)); FPS=30
async def page(p,html):
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--allow-file-access-from-files','--disable-web-security'])
    pg=await b.new_page(viewport={'width':1080,'height':1920}); errs=[]
    pg.on('pageerror',lambda e: errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    await pg.goto(f'file://{HERE}/{html}'); await pg.evaluate('window.ready'); await pg.wait_for_timeout(300)
    return b,pg,errs
async def stills(html,ts):
    async with async_playwright() as p:
        b,pg,errs=await page(p,html); tag=html.split('.')[0]
        for t in ts:
            await pg.evaluate(f'render({t})'); await pg.screenshot(path=f'{HERE}/check/{tag}_{t:05.2f}.jpg',type='jpeg',quality=80)
        await b.close(); print('errors:',errs[:5])
async def full(html,a,bnd,name):
    async with async_playwright() as p:
        b,pg,errs=await page(p,html)
        ev=await pg.evaluate('events()'); json.dump(ev,open(f'{HERE}/out/{html.split(".")[0]}_events.json','w'))
        n0=int(round(a*FPS)); n1=int(round(bnd*FPS)); tmp=f'{HERE}/out/tmp_{name}.mp4'
        ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate',str(FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p',tmp],stdin=subprocess.PIPE)
        for i in range(n0,n1):
            await pg.evaluate(f'render({i/FPS})'); ff.stdin.write(await pg.screenshot(type='jpeg',quality=92))
        ff.stdin.close(); rc=ff.wait(); await b.close()
        if rc==0: os.replace(tmp,f'{HERE}/out/{name}.mp4'); print('ok',name,errs[:3])
        else: print('fail',name)
if __name__=='__main__':
    if sys.argv[1]=='stills': asyncio.run(stills(sys.argv[2],[float(x) for x in sys.argv[3:]]))
    else: asyncio.run(full(sys.argv[2],float(sys.argv[3]),float(sys.argv[4]),sys.argv[5]))
