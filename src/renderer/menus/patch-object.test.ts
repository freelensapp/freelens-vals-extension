import { Renderer } from "@freelensapp/extensions";
import { afterEach, describe, expect, it, vi } from "vitest";
import { patchObject } from "./patch-object";

afterEach(() => {
  vi.restoreAllMocks();
});

const object = { kind: "ValsSecret", metadata: { name: "test", namespace: "vals" } };

// As the host's `JsonApiErrorParsed`, which is no `Error`.
const failedRequest = (code: number, message: string) => ({ code, toString: () => message });

const notificationOf = async (
  error: unknown,
  patched: typeof object | { kind: string; metadata: { name: string } },
) => {
  const notify = vi.spyOn(Renderer.Component.Notifications, "error");

  await patchObject("refresh", patched, () => Promise.reject(error));

  expect(notify).toHaveBeenCalledOnce();
  return notify.mock.calls[0][0];
};

describe("patchObject", () => {
  it("shows nothing when the patch succeeds", async () => {
    const notify = vi.spyOn(Renderer.Component.Notifications, "error");

    await patchObject("refresh", object, () => Promise.resolve());

    expect(notify).not.toHaveBeenCalled();
  });

  it.each([
    [
      403,
      'valssecrets.digitalis.io "test" is forbidden: User "dev" cannot patch resource "valssecrets"',
      "the cluster denied the request",
    ],
    [404, 'valssecrets.digitalis.io "test" not found', "it was not found on the cluster"],
    [
      409,
      'Operation cannot be fulfilled on valssecrets.digitalis.io "test": the object has been modified',
      "it conflicts with another change, try again",
    ],
  ])("words a %i and keeps the message of the server", async (code, message, explanation) => {
    expect(await notificationOf(failedRequest(code, message), object)).toBe(
      `Failed to refresh ValsSecret vals/test: ${explanation}: ${message}`,
    );
  });

  it.each([
    ["another status code", failedRequest(500, "etcdserver: request timed out"), "etcdserver: request timed out"],
    ["an Error", new Error("Failed to fetch"), "Failed to fetch"],
    ["a text", "denied", "denied"],
  ])("shows the message alone for %s", async (_, error, message) => {
    expect(await notificationOf(error, object)).toBe(`Failed to refresh ValsSecret vals/test: ${message}`);
  });

  it("names a cluster-scoped object by its name alone", async () => {
    expect(await notificationOf(new Error("failed"), { kind: "Thing", metadata: { name: "test" } })).toBe(
      "Failed to refresh Thing test: failed",
    );
  });
});
