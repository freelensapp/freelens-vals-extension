// @vitest-environment jsdom

import { Common, Renderer } from "@freelensapp/extensions";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ObjectAnnotations } from "./object-annotations";

type Api = NonNullable<ReturnType<typeof Renderer.K8sApi.apiManager.getApiByKind>>;

// The part of the host's `KubeApi` that the component calls.
function mockApi(list: (...args: unknown[]) => Promise<unknown>) {
  const api = { list: vi.fn(list) };

  vi.spyOn(Renderer.K8sApi.apiManager, "getApiByKind").mockReturnValue(api as unknown as Api);

  return api;
}

const object = (annotations: string[]) => ({ getAnnotations: (filter?: boolean) => (filter ? annotations : []) });

const secretAnnotations = (revision: string) => (
  <ObjectAnnotations
    title="Secret Annotations"
    apiVersion="v1"
    kind="Secret"
    name="written"
    namespace="vals"
    revision={revision}
  />
);

const renderSecretAnnotations = (revision = "1") => render(secretAnnotations(revision));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("ObjectAnnotations", () => {
  it("shows the annotations of the object, read by name, without its data", async () => {
    const api = mockApi(async () => [object(["vals-operator.digitalis.io/last-updated=2026-11-16T20.00.00Z"])]);

    renderSecretAnnotations();

    expect((await screen.findByRole("group", { name: "Secret Annotations" })).textContent).toBe(
      "vals-operator.digitalis.io/last-updated=2026-11-16T20.00.00Z",
    );
    expect(Renderer.K8sApi.apiManager.getApiByKind).toHaveBeenCalledWith("Secret", "v1");
    expect(api.list).toHaveBeenCalledWith(
      {
        namespace: "vals",
        reqInit: {
          headers: { accept: "application/json;as=PartialObjectMetadataList;g=meta.k8s.io;v=v1" },
          signal: expect.any(AbortSignal),
        },
      },
      { fieldSelector: "metadata.name=written" },
    );
  });

  it("is hidden when the object does not exist", async () => {
    const api = mockApi(async () => []);

    renderSecretAnnotations();

    await waitFor(() => expect(api.list).toHaveBeenCalled());
    expect(screen.queryByRole("group")).toBeNull();
  });

  describe("when the object cannot be read", () => {
    // As the host's `JsonApiErrorParsed`, which is no `Error`.
    const failedRequest = (code: number, message: string) => ({ code, toString: () => message });

    // Shows the annotations first, so that the item that goes away shows that the failure was handled.
    const failSecondRead = async (error: unknown) => {
      const warn = vi.spyOn(Common.logger, "warn").mockReset();
      const api = mockApi(async () => [object(["a=1"])]);
      const { rerender } = renderSecretAnnotations("1");

      await screen.findByRole("group");
      api.list.mockRejectedValueOnce(error);
      rerender(secretAnnotations("2"));
      await waitFor(() => expect(screen.queryByRole("group")).toBeNull());

      return warn;
    };

    it("is hidden without a log line for a 403", async () => {
      const warn = await failSecondRead(failedRequest(403, "secrets is forbidden"));

      expect(warn).not.toHaveBeenCalled();
    });

    it("is hidden and logs a warning that names the object for another status code", async () => {
      const warn = await failSecondRead(failedRequest(500, "etcdserver: request timed out"));

      expect(warn).toHaveBeenCalledExactlyOnceWith(
        "[@freelensapp/vals-extension]: cannot read the annotations of Secret vals/written: etcdserver: request timed out",
      );
    });

    it.each([
      // An object that does not exist: the host rejects the `items: null` of an empty list of metadata.
      ["an empty list", new Error("GET multiple request to /api/v1/secrets returned not an array: null")],
      ["a request without an answer", new Error("Failed to fetch")],
      ["a denial in plain text", "Forbidden by the proxy"],
    ])("is hidden without a log line for %s", async (_, error) => {
      const warn = await failSecondRead(error);

      expect(warn).not.toHaveBeenCalled();
    });

    it("logs nothing for an aborted request", async () => {
      const warn = vi.spyOn(Common.logger, "warn").mockReset();
      let abort = () => {};
      mockApi(() => new Promise((_, reject) => (abort = () => reject(new Error("The operation was aborted")))));
      const { unmount } = renderSecretAnnotations();

      unmount();
      abort();
      await new Promise((resolve) => setTimeout(resolve, 0));

      expect(warn).not.toHaveBeenCalled();
    });
  });

  it("is hidden when the cluster does not serve the kind", () => {
    renderSecretAnnotations();

    expect(screen.queryByRole("group")).toBeNull();
  });

  it("reads the object again when the revision changes", async () => {
    const api = mockApi(async () => [object(["a=1"])]);
    const { rerender } = renderSecretAnnotations("1");

    await screen.findByRole("group");
    rerender(secretAnnotations("2"));

    await waitFor(() => expect(api.list).toHaveBeenCalledTimes(2));
  });

  it("aborts the request when the panel closes", () => {
    const api = mockApi(() => new Promise(() => {}));
    const { unmount } = renderSecretAnnotations();

    unmount();

    const [[{ reqInit }]] = api.list.mock.calls as [[{ reqInit: { signal: AbortSignal } }]];

    expect(reqInit.signal.aborted).toBe(true);
  });
});
