import { expect, test } from "vitest";
import { Topic } from "./topic";

test("every subscription receives its own copy", () => {
  const photos = new Topic<string>();
  photos.subscribe("thumbnails");
  photos.subscribe("moderation");
  photos.publish("photo-1");
  expect(photos.pull("thumbnails")).toBe("photo-1");
  expect(photos.pull("moderation")).toBe("photo-1");
});

test("two machines on the same subscription share the messages", () => {
  const photos = new Topic<string>();
  photos.subscribe("thumbnails"); // machine 1
  photos.subscribe("thumbnails"); // machine 2, same name: no second copy
  photos.publish("photo-1");
  photos.publish("photo-2");
  expect([photos.pull("thumbnails"), photos.pull("thumbnails")]).toEqual(["photo-1", "photo-2"]);
  expect(photos.pull("thumbnails")).toBeUndefined();
});

test("a subscription does not see messages published before it existed", () => {
  const photos = new Topic<string>();
  photos.publish("photo-1");
  photos.subscribe("search");
  expect(photos.pull("search")).toBeUndefined();
});

test("a stopped subscriber finds its messages waiting", () => {
  const photos = new Topic<string>();
  photos.subscribe("thumbnails");
  photos.subscribe("moderation");
  photos.publish("photo-1");
  photos.pull("thumbnails");
  photos.publish("photo-2");
  expect([photos.pull("moderation"), photos.pull("moderation")]).toEqual(["photo-1", "photo-2"]);
});
