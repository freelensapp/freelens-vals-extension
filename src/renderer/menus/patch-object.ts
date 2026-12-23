import { Renderer } from "@freelensapp/extensions";

const {
  Component: { Notifications },
  K8sApi: { getStatusCode },
} = Renderer;

interface PatchedObject {
  kind: string;
  metadata: { name: string; namespace?: string };
}

/** What a failed patch means to the user, by its status code. */
const explanations: Partial<Record<number, string>> = {
  // Of the RBAC authorizer, or of an admission webhook.
  403: "the cluster denied the request",
  404: "it was not found on the cluster",
  409: "it conflicts with another change, try again",
};

/**
 * Runs the patch of a menu item and shows a failure as an error notification that names the action, the kind and the
 * object. The patch runs in `onClick`, and an error in an event handler does not reach the host's error boundary,
 * so the returned promise never rejects.
 *
 * The host's API rejects a failed request with a `JsonApiErrorParsed`, which is no `Error` and whose `toString()`
 * gives the messages of the response. They follow the wording of a 403, a 404 or a 409, as they name the missing
 * permission or the conflict.
 */
export async function patchObject(action: string, object: PatchedObject, patch: () => Promise<unknown>): Promise<void> {
  try {
    await patch();
  } catch (error) {
    const { name, namespace } = object.metadata;
    const message = error instanceof Error ? error.message : String(error);
    const code = getStatusCode(error);
    const explanation = code === undefined ? undefined : explanations[code];
    const reason = explanation ? `${explanation}: ${message}` : message;
    Notifications.error(`Failed to ${action} ${object.kind} ${namespace ? `${namespace}/` : ""}${name}: ${reason}`);
  }
}
