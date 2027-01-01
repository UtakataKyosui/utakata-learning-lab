import { expect, test, type Page } from "@playwright/test";

async function expectNoHorizontalOverflow(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    await page.evaluate(() => document.documentElement.clientWidth),
  );
}

async function selectAndGrade(page: Page, answer: string, confidence: string, keyboard = false) {
  const answerRadio = page.getByRole("radio", { name: answer, exact: true });
  const confidenceRadio = page.getByRole("radio", { name: confidence, exact: true });
  const submit = page.getByRole("button", { name: "答え合わせ", exact: true });
  if (keyboard) {
    await answerRadio.focus();
    await answerRadio.press("Space");
    await confidenceRadio.focus();
    await confidenceRadio.press("Space");
    await submit.focus();
    await submit.press("Enter");
  } else {
    await answerRadio.check();
    await confidenceRadio.check();
    await submit.click();
  }
}

test("diagnosis flow, confidence and review candidates", async ({ page }, testInfo) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "知識を、使える力に。" })).toBeVisible();
  await expect(page.getByRole("button", { name: "答え合わせ" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "答え合わせ" })).toHaveAttribute("data-slot", "button");
  await expect(page.getByRole("region", { name: "学習診断" })).toHaveAttribute("data-slot", "card");
  await expect(page.getByRole("progressbar", { name: "診断の進捗" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Goで実践する" })).toHaveCount(0);
  await expectNoHorizontalOverflow(page);

  // Correctness and self-reported confidence are independent. Incorrect answer, unsure correct answer, confident correct answer.
  await selectAndGrade(page, "可用性", "推測で選んだ", testInfo.project.name.startsWith("desktop"));
  await expect(page.getByRole("heading", { name: "ここを学び直そう" })).toBeVisible();
  await expect(page.getByText("正解：原子性", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Goで実践する" })).toBeVisible();
  await expect(page.getByRole("radio", { name: "可用性" })).toBeDisabled();
  await expectNoHorizontalOverflow(page);
  await testInfo.attach("question-feedback", { body: await page.screenshot({ fullPage: true }), contentType: "image/png" });
  await page.getByRole("button", { name: "次へ" }).click();

  await selectAndGrade(page, "冪等性キーと一意制約を組み合わせる", "少し不安がある");
  await expect(page.getByRole("heading", { name: "正解です" })).toBeVisible();
  await page.getByRole("button", { name: "次へ" }).click();

  await selectAndGrade(page, "request.Context()", "理由まで説明できる");
  await expect(page.getByRole("heading", { name: "正解です" })).toBeVisible();
  await page.getByRole("button", { name: "次へ" }).click();

  await expect(page.getByRole("heading", { name: "診断結果" })).toBeVisible();
  await expect(page.getByText("2 / 3 正解", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "データベース", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "ネットワーク", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Go・並行処理", exact: true })).toHaveCount(0);
  await expectNoHorizontalOverflow(page);
  await testInfo.attach("diagnosis-result", { body: await page.screenshot({ fullPage: true }), contentType: "image/png" });

  await page.getByRole("button", { name: "もう一度診断する" }).click();
  await expect(page.getByRole("button", { name: "答え合わせ" })).toBeDisabled();
  await expect(page.getByRole("heading", { name: "診断結果" })).toHaveCount(0);
});

test("failed grading recovers and retries the real Go API", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("radio", { name: "原子性", exact: true })).toBeVisible();
  let failOnce = true;
  await page.route("**/api/diagnosis", async route => {
    if (route.request().method() === "POST" && failOnce) {
      failOnce = false;
      await route.fulfill({ status: 503, contentType: "application/json", body: JSON.stringify({ error: "test_unavailable" }) });
    } else {
      await route.continue();
    }
  });
  await selectAndGrade(page, "原子性", "理由まで説明できる");
  const alert = page.getByRole("main").getByRole("alert");
  await expect(alert).toContainText("採点できませんでした");
  await expectNoHorizontalOverflow(page);
  await expect(page.getByRole("button", { name: "答え合わせ" })).toBeEnabled();
  await page.getByRole("button", { name: "答え合わせ" }).click();
  await expect(page.getByRole("heading", { name: "正解です" })).toBeVisible();
  await expect(alert).toHaveCount(0);
  await expectNoHorizontalOverflow(page);
});
