// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ValsSecret } from "./api/vals-secret/vals-secret-v1";
import { ReadyColumn, valsSecretColumns } from "./printer-columns";

import type { Condition } from "./api/vals-secret/vals-secret-v1";

afterEach(() => {
  cleanup();
});

const condition = (type: string, status: Condition["status"]): Condition => ({
  type,
  status,
  lastTransitionTime: "2026-12-20T08:00:00Z",
  reason: "Test",
  message: "",
});

const build = (conditions?: Condition[]) =>
  new ValsSecret({
    apiVersion: "digitalis.io/v1",
    kind: "ValsSecret",
    metadata: {
      name: "test",
      namespace: "vals",
      selfLink: "/apis/digitalis.io/v1/namespaces/vals/valssecrets/test",
    },
    spec: { data: {} },
    status: conditions && { conditions },
  });

describe("ReadyColumn", () => {
  it.each([
    ["True", "Ready", "success"],
    ["False", "Not Ready", "error"],
    ["Unknown", "Unknown", "warning"],
  ] as const)("shows a Ready condition that is %s as the badge %s", (status, label, className) => {
    const { container } = render(
      <ReadyColumn object={build([condition("Other", "True"), condition("Ready", status)])} />,
    );

    expect(container.textContent).toBe(label);
    expect(screen.getByText(label).className).toBe(className);
  });

  it.each([
    ["a status", undefined],
    ["conditions", []],
    ["a Ready condition", [condition("Other", "True")]],
  ])("shows - without %s", (_, conditions) => {
    const { container } = render(<ReadyColumn object={build(conditions)} />);

    expect(container.textContent).toBe("-");
  });
});

describe("valsSecretColumns", () => {
  it("hides Target, which the details panel shows, and renders Ready", () => {
    expect(valsSecretColumns).toEqual({ Target: { hidden: true }, Ready: { Render: ReadyColumn } });
  });
});
