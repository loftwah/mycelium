import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
const {chromium, webkit} = await import(process.env.PLAYWRIGHT_MODULE || 'playwright')
for (const [engine,width] of [[chromium,1280],[chromium,320],[webkit,390]]) {
  const browser = await engine.launch()
  try {
    const phone = width < 600
    const page = await browser.newPage({viewport:{width,height:840},hasTouch:phone,isMobile:phone})
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    await page.goto(pathToFileURL(resolve(process.argv[2],'index.html')).href)
    page.setDefaultTimeout(4000)
    const field = name => page.locator('[name=' + name + ']')
    const press = async locator => {
      if (phone) await locator.tap()
      else { await locator.focus(); await page.keyboard.press('Enter') }
    }
    const search = () => press(page.getByRole('button',{name:'Search',exact:true}))
    const results = page.getByRole('listitem')
    assert.equal(await results.count(),7)
    assert.equal(await results.filter({hasText:'Finch'}).count(),2)
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
    if (!phone) {
      await page.keyboard.press('Tab')
      assert.ok(await field('title').evaluate(e => e === document.activeElement))
      await page.keyboard.press('Tab')
      await page.keyboard.type('66')
      await page.keyboard.press('Enter')
      assert.equal(await results.count(),1)
      assert.match(await results.innerText(),/Finch #66/)
      await field('maker').fill('')
    }
    await field('reader').selectOption('1')
    await field('tag').selectOption('games')
    await field('compat').selectOption('yes')
    await search()
    assert.equal(await results.count(),1)
    assert.match(await results.innerText(),/Finch #66/)
    await field('compat').selectOption('')
    await field('maker').fill('1')
    await search()
    assert.equal(await results.count(),1)
    await press(results.getByRole('button'))
    assert.equal(await page.locator('#decision').innerText(),'Reader update needed')
    await press(page.locator('#retry'))
    assert.equal(await page.locator('#decision').innerText(),'Copy opened')
    assert.match(await page.locator('#detail').innerText(),/Finch #1 · v2/)
    await field('title').fill('no such entry')
    await search()
    assert.equal(await results.count(),0)
    assert.match(await page.getByRole('status').innerText(),/No matches/)
    await field('title').fill('')
    await field('maker').fill('')
    await field('tag').selectOption('')
    await search()
    assert.equal(await results.count(),25)
    assert.match(await page.getByRole('status').innerText(),/698/)
    assert.match(await results.nth(1).innerText(),/from #2 v1/)
    await press(page.locator('#more'))
    assert.equal(await results.count(),50)
    assert.deepEqual(errors,[])
    console.log(engine.name(),width,'passed')
  } finally { await browser.close() }
}
