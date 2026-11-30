import { expect, test } from "bun:test";
import { isAllowedPushEndpoint } from "./push-endpoint";

test("accepts the browser vendors' push services", () => {
  expect(isAllowedPushEndpoint("https://fcm.googleapis.com/fcm/send/abc")).toBe(true);
  expect(isAllowedPushEndpoint("https://updates.push.services.mozilla.com/wpush/v2/abc")).toBe(true);
  expect(isAllowedPushEndpoint("https://web.push.apple.com/abc")).toBe(true);
  expect(isAllowedPushEndpoint("https://db5p.notify.windows.com/w/?token=abc")).toBe(true);
});

test("rejects any other destination", () => {
  expect(isAllowedPushEndpoint("https://evil.example.com/x")).toBe(false);
  expect(isAllowedPushEndpoint("http://fcm.googleapis.com/fcm/send/abc")).toBe(false);
  expect(isAllowedPushEndpoint("https://169.254.169.254/latest/meta-data")).toBe(false);
  expect(isAllowedPushEndpoint("https://fcm.googleapis.com.evil.example/x")).toBe(false);
  expect(isAllowedPushEndpoint("https://evilpush.apple.com/x")).toBe(false);
  expect(isAllowedPushEndpoint("https://fcm.googleapis.com:8443/x")).toBe(false);
  expect(isAllowedPushEndpoint("not a url")).toBe(false);
});
