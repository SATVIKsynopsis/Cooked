import { html } from "hono/html";
import { layout, quickForm, type Html, type PageContext } from "./layout.js";

const page = (ctx: PageContext, title: string, text: string, label: string): Html =>
  layout(ctx, {
    title,
    page: "message",
    head: html`<meta name="robots" content="noindex">`,
    body: html`<main class="col"><h1 class="hero">${title}</h1><p class="sub">${text}</p>${quickForm(label, "Check")}</main>`,
  });

export const notFoundPage = (ctx: PageContext, name: string) =>
  page(ctx, "404% cooked", `We couldn't find @${name} on GitHub. Check the spelling? (Organisations don't count, sorry.)`, "Try another username");

export const invalidPage = (ctx: PageContext) =>
  page(ctx, "404% cooked", "That doesn't look like a GitHub username.", "Try another username");

export const rateLimitedPage = (ctx: PageContext) =>
  page(ctx, "The oven's full", "Slow down, chef. Try again in a minute 🔥", "Try again");

export const brokenPage = (ctx: PageContext) =>
  page(ctx, "The oven's broken", "GitHub isn't answering right now, so we can't score anyone. Give it a minute and try again.", "Try again");

export const lostPage = (ctx: PageContext) =>
  page(ctx, "404% cooked", "This page doesn't exist. Your GitHub might, though.", "Check a username");
