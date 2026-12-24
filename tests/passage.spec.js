import { test,expect } from '@playwright/test';

test('Dusk to morning keeps the stork, its gap and the radar window distinct',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await page.goto('passage.html');
  await expect(page).toHaveTitle('Zugunruhe · Dusk to morning');
  const clock=page.locator('#clock'),play=page.locator('#play'),canvas=page.locator('canvas'),label=page.locator('#bird');
  await expect(play).toBeEnabled();await expect(clock).toHaveValue('-28');
  await expect(label).toContainText('recorded 15:30');
  await play.click();await expect.poll(async()=>Number(await clock.inputValue())).toBeGreaterThan(-28);
  const visit=async name=>{
    await page.getByRole('button',{name:'Chapters',exact:true}).click();
    await page.getByRole('button',{name,exact:true}).click();
  };
  await visit('A sea');await expect(clock).toHaveValue('58');
  await expect(label.locator('strong')).toBeVisible();await expect(label).toContainText('no position since 20:00');
  await expect(page.locator('#evidence')).toContainText('estimated field');
  await visit('Day');await expect(page.locator('#view-title')).toHaveText('Hansi goes on.');
  await expect(page.locator('#evidence')).toContainText('radar window closed');
  const box=await canvas.boundingBox();
  await page.mouse.move(box.x+box.width*.45,box.y+box.height*.6);await page.mouse.down();
  await page.mouse.move(box.x+box.width*.6,box.y+box.height*.6,{steps:5});await page.mouse.up();
  await expect(page.locator('#status')).toHaveText('Exploring · time paused');
  await page.getByRole('button',{name:'Continue journey',exact:true}).click();
  await expect(play).toHaveAttribute('aria-label','Pause');
  await canvas.press('End');await expect(clock).toHaveValue('210');await expect(label).toContainText('recorded 11:');
  await page.getByRole('button',{name:'Chapters',exact:true}).click();
  await page.getByRole('button',{name:'About this journey ↗',exact:true}).click();
  await expect(page.locator('#notes')).toBeVisible();
  await page.keyboard.press('Escape');await expect(page.locator('#notes')).toBeHidden();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});

test.describe('reduced motion',()=>{
  test.use({reducedMotion:'reduce'});
  test('the view holds still while the clock advances',async({page})=>{
    await page.goto('passage.html');await expect(page.locator('#play')).toBeEnabled();
    // The late-afternoon chapter ends at index 0, so this check stays inside it.
    const place=page.locator('.map-label').first();
    await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});
    const pose=await place.getAttribute('style');
    await page.locator('#play').click();
    await expect.poll(async()=>Number(await page.locator('#clock').inputValue())).toBeGreaterThan(-27.5);
    await expect(place).toHaveAttribute('style',pose);
  });
});
