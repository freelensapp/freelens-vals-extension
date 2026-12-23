import { type Common, Renderer } from "@freelensapp/extensions";
import { ValsSecret } from "./api/vals-secret/vals-secret-v1";

import type { ConditionStatus } from "./api/vals-secret/vals-secret-v1";

type ColumnProps = Common.Types.CustomResourceColumnProps<ValsSecret>;

const {
  Component: { Badge },
} = Renderer;

// The classes are global ones of the host (`app.scss`), which set the color of the text; `Badge` has none of its own.
const readyBadges: Record<ConditionStatus, { label: string; className: string }> = {
  True: { label: "Ready", className: "success" },
  False: { label: "Not Ready", className: "error" },
  Unknown: { label: "Unknown", className: "warning" },
};

/**
 * The `Ready` printer column of a `ValsSecret` as a colored badge, or `-` without a `Ready` condition: the operator
 * sets the conditions only with `spec.target`, and the host shows the row of the column whatever this renders.
 */
export function ReadyColumn({ object }: Pick<ColumnProps, "object">) {
  const status = ValsSecret.getReadyStatus(object);

  return status ? <Badge {...readyBadges[status]} /> : <>-</>;
}

/**
 * The printer columns of a `ValsSecret` that the extension shows its own way, by their `name` in the CRD. The host
 * ignores a name that the CRD does not have, without a log line; the integration test of the details checks them.
 */
export const valsSecretColumns: Record<string, Common.Types.CustomResourceColumn<ValsSecret>> = {
  // The kind of the target, which "Target Status" of the details panel shows with a link to the object.
  Target: { hidden: true },
  Ready: { Render: ReadyColumn },
};
