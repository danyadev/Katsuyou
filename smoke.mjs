import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage();
  p.setDefaultTimeout(3000);
  p.on("pageerror", console.error);
  await p.goto(new URL("dist/Katsuyo.html", import.meta.url).href);
  assert.equal(
    await p
      .locator("body")
      .evaluate((el) => getComputedStyle(el).backgroundColor),
    "rgb(0, 0, 0)",
  );
  await p.locator(".theme").click();
  await p.reload();
  assert.equal(await p.locator(".theme").getAttribute("aria-pressed"), "false");
  await p.locator(".theme").click();
  await p.getByText("100", { exact: true }).click();
  const toggle = (name) =>
    p.getByRole("checkbox", { name, exact: true }).click();
  for (const width of [375, 851, 1280]) {
    await p.setViewportSize({ width, height: 820 });
    assert.ok(
      await p.evaluate(
        () =>
          document.documentElement.scrollWidth <= innerWidth &&
          [...document.querySelectorAll(".family summary")].every(
            (el) =>
              el.getBoundingClientRect().left >=
              el
                .closest(".family")
                .querySelector("label")
                .getBoundingClientRect().right,
          ),
      ),
    );
  }
  await toggle("Polite negative past");
  await p.locator("summary").first().click();
  await toggle("Progressive · Polite negative past");
  await p.reload();
  await p.locator("summary").first().click();
  for (const name of [
    "Polite negative past",
    "Progressive · Polite negative past",
  ]) {
    assert.ok(await p.getByRole("checkbox", { name, exact: true }).isChecked());
    await toggle(name);
  }
  for (const name of [
    "Past",
    "Negative past",
    "て form",
    "Polite negative",
    "い adjective",
    "な adjective",
  ])
    await toggle(name);
  await p.getByText(/246 exercises across 41 words/).waitFor();
  await toggle("Plain");
  await toggle("Polite");
  assert.ok(await p.getByText("Start practice").isDisabled());
  await p.getByLabel("Start from different forms").check();
  await p.getByText(/82 exercises across 41 words/).waitFor();
  await toggle("Plain");
  await toggle("Polite");
  await p.getByText(/492 exercises across 41 words/).waitFor();
  await p.getByLabel(/Allow .*no change/).check();
  await p.reload();
  assert.equal(await p.getByLabel("Custom length").inputValue(), "100");
  assert.ok(await p.getByLabel(/Allow .*no change/).isChecked());
  assert.ok(await p.getByLabel("Start from different forms").isChecked());
  await p.getByLabel("Start from different forms").uncheck();
  await p.getByLabel(/Allow .*no change/).uncheck();
  await p.reload();
  await p.getByText(/246 exercises across 41 words/).waitFor();
  await p.getByText("Start practice").click();
  const input = p.getByLabel("Answer", { exact: true });
  await input.fill("た1");
  await input.press("Enter");
  await p.getByText(/without a penalty/).waitFor();
  let last = "";
  for (let i = 0; i < 100; i++) {
    const prompt =
      (await p.locator(".word").innerText()) +
      (await p.locator(".task").innerText());
    assert.notEqual(prompt, last);
    last = prompt;
    await input.fill("あ");
    await input.press("Enter");
    await p.locator(".bad").waitFor();
    await input.press("Enter");
  }
  await p.getByText("0 / 100 correct").waitFor();
  await p.reload();
  await p.getByText(/exercises in review/).waitFor();
  await p.evaluate(() => {
    const data = JSON.parse(localStorage.getItem("katsuyo.v1"));
    data.config.targets = [0, 5];
    data.config.types = [1];
    data.m.last = null;
    data.m.traces = { "e24-0-5": { last: 1, hits: 0, due: 0 } };
    localStorage.setItem("katsuyo.v1", JSON.stringify(data));
  });
  await p.reload();
  await p.getByText("Start practice").click();
  assert.equal(await p.locator("ruby").count(), 0);
  assert.equal(await p.locator(".practice > p").innerText(), "eat");
  await input.pressSequentially("tabenashita");
  assert.equal(await input.inputValue(), "たべなした");
  await input.press("Enter");
  await p.getByText(/Possible typo/).waitFor();
  assert.equal(await p.locator("ruby").count(), 0);
  await input.fill("");
  await input.pressSequentially("sh");
  assert.equal(await input.inputValue(), "sh");
  await input.pressSequentially("ita");
  assert.equal(await input.inputValue(), "した");
  await input.press("Home");
  await input.pressSequentially("tabema");
  assert.equal(await input.inputValue(), "たべました");
  await input.dispatchEvent("compositionstart");
  await input.fill("ka");
  assert.equal(await input.inputValue(), "ka");
  await input.fill("食べました");
  await input.dispatchEvent("compositionend");
  assert.equal(await input.inputValue(), "食べました");
  await input.fill("");
  await input.pressSequentially("yondemashita");
  assert.equal(await input.inputValue(), "よんでました");
  await input.fill("");
  await input.pressSequentially("tabemashita");
  assert.equal(await input.inputValue(), "たべました");
  await input.press("Enter");
  await p.locator(".good").waitFor();
  assert.equal(await p.locator(".row b").innerText(), "1 / 100");
  assert.equal(await p.locator("rt").innerText(), "た");
  assert.equal(await p.locator(".practice > p").innerText(), "Ichidan · eat");
  await p.reload();
  await p.evaluate(() => {
    const data = JSON.parse(localStorage.getItem("katsuyo.v1"));
    data.m.last = null;
    data.m.traces = { "e24-0-5": { last: 1, hits: 0, due: 0 } };
    localStorage.setItem("katsuyo.v1", JSON.stringify(data));
  });
  await p.reload();
  await p.getByLabel("Show furigana above kanji").check();
  await p.getByLabel("Show word type").check();
  await p.reload();
  await p.getByText("Start practice").click();
  await p.locator(".word rt").waitFor();
  assert.match(await p.locator(".practice > p").innerText(), /^Ichidan · /);
  await input.fill("飲べました");
  await input.press("Enter");
  await p.getByText(/Possible typo/).waitFor();
  await input.press("Enter");
  await p.locator(".bad").waitFor();
  assert.equal(await p.locator(".row b").innerText(), "1 / 100");
  console.log("passed");
} finally {
  await b.close();
}
