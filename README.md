# @freelensapp/vals-extension

[![Home](https://img.shields.io/badge/%F0%9F%8F%A0-freelens.app-02a7a0)](https://freelens.app)
[![GitHub](https://img.shields.io/github/stars/freelensapp/freelens-vals-extension?style=flat&label=GitHub%20%E2%AD%90)](https://github.com/freelensapp/freelens-vals-extension)
[![Release](https://img.shields.io/github/v/release/freelensapp/freelens-vals-extension?display_name=tag&sort=semver)](https://github.com/freelensapp/freelens-vals-extension/releases)
[![npm](https://img.shields.io/npm/v/@freelensapp/vals-extension.svg)](https://www.npmjs.com/package/@freelensapp/vals-extension)
[![Unit tests](https://github.com/freelensapp/freelens-vals-extension/actions/workflows/unit-tests.yaml/badge.svg?branch=main)](https://github.com/freelensapp/freelens-vals-extension/actions/workflows/unit-tests.yaml)
[![Integration tests](https://github.com/freelensapp/freelens-vals-extension/actions/workflows/integration-tests.yaml/badge.svg?branch=main)](https://github.com/freelensapp/freelens-vals-extension/actions/workflows/integration-tests.yaml)
[![Trunk Check](https://github.com/freelensapp/freelens-vals-extension/actions/workflows/trunk-check.yaml/badge.svg?branch=main)](https://github.com/freelensapp/freelens-vals-extension/actions/workflows/trunk-check.yaml)

## Overview

A [Freelens](https://freelens.app) extension for
[vals-operator](https://github.com/digitalis-io/vals-operator), the Kubernetes
operator that syncs secrets from the backends of
[vals](https://github.com/helmfile/vals), such as HashiCorp Vault, OpenBao,
AWS Secrets Manager or GCP Secret Manager, into Kubernetes `Secret`s, and
issues database credentials from the database secrets engine of Vault or
OpenBao.

The extension lives in the cluster sidebar under **Vals**: **Vals Secrets**
and **DB Secrets**, each object with the `Secret` it writes. Each kind has a
details panel, next to the conditions and the events that Freelens shows for
any custom resource: the annotations of the written `Secret`, such as the time
of its last update or the lease of the database credentials, the `ref` of every
data source, the templates, the databases whose password the operator updates,
the workloads it restarts, and a custom target with its last apply. The
written `Secret`, the rollout targets and the custom target link to their
details in Freelens. The menu of a `ValsSecret` refreshes it: vals-operator
reads the backend again, without waiting for the TTL.

Of the objects that the operator writes, the extension reads the metadata
only: it never reads the data of a `Secret`, and shows the reference of a
secret, never its value.

[Video Demo](https://github.com/user-attachments/assets/605ff6cc-c82b-400d-8b91-92241f9d6a00)

<picture>
  <source
    media="(prefers-color-scheme: dark)"
    srcset="https://github.com/freelensapp/freelens-vals-extension/raw/main/docs/screenshots/vals-secrets-dark.png"
  >
  <source
    media="(prefers-color-scheme: light)"
    srcset="https://github.com/freelensapp/freelens-vals-extension/raw/main/docs/screenshots/vals-secrets-light.png"
  >
  <img
    alt="The Vals Secrets of a cluster, each with the Secret it writes and the number of its data keys"
    src="https://github.com/freelensapp/freelens-vals-extension/raw/main/docs/screenshots/vals-secrets-dark.png"
  >
</picture>

<picture>
  <source
    media="(prefers-color-scheme: dark)"
    srcset="https://github.com/freelensapp/freelens-vals-extension/raw/main/docs/screenshots/vals-details-dark.png"
  >
  <source
    media="(prefers-color-scheme: light)"
    srcset="https://github.com/freelensapp/freelens-vals-extension/raw/main/docs/screenshots/vals-details-light.png"
  >
  <img
    alt="The details of a ValsSecret: its Secret with the Secret's annotations, its refresh, the references of its data and a template"
    src="https://github.com/freelensapp/freelens-vals-extension/raw/main/docs/screenshots/vals-details-dark.png"
  >
</picture>

<picture>
  <source
    media="(prefers-color-scheme: dark)"
    srcset="https://github.com/freelensapp/freelens-vals-extension/raw/main/docs/screenshots/vals-menu-dark.png"
  >
  <source
    media="(prefers-color-scheme: light)"
    srcset="https://github.com/freelensapp/freelens-vals-extension/raw/main/docs/screenshots/vals-menu-light.png"
  >
  <img
    alt="The menu of a ValsSecret, with Refresh next to the items of Freelens"
    src="https://github.com/freelensapp/freelens-vals-extension/raw/main/docs/screenshots/vals-menu-dark.png"
  >
</picture>

<picture>
  <source
    media="(prefers-color-scheme: dark)"
    srcset="https://github.com/freelensapp/freelens-vals-extension/raw/main/docs/screenshots/vals-target-dark.png"
  >
  <source
    media="(prefers-color-scheme: light)"
    srcset="https://github.com/freelensapp/freelens-vals-extension/raw/main/docs/screenshots/vals-target-light.png"
  >
  <img
    alt="The details of a ValsSecret with a custom target: the ConfigMap it renders, and the one it wrote with its last apply"
    src="https://github.com/freelensapp/freelens-vals-extension/raw/main/docs/screenshots/vals-target-dark.png"
  >
</picture>

<picture>
  <source
    media="(prefers-color-scheme: dark)"
    srcset="https://github.com/freelensapp/freelens-vals-extension/raw/main/docs/screenshots/db-details-dark.png"
  >
  <source
    media="(prefers-color-scheme: light)"
    srcset="https://github.com/freelensapp/freelens-vals-extension/raw/main/docs/screenshots/db-details-light.png"
  >
  <img
    alt="The DB Secrets of a cluster and the details of one: its Secret with the lease of the credentials, the Vault mount and role, and the workload it restarts"
    src="https://github.com/freelensapp/freelens-vals-extension/raw/main/docs/screenshots/db-details-dark.png"
  >
</picture>

## Requirements

- Freelens >= 2.2.0; for Freelens 2.0 and 2.1, use release
  [1.1.0](https://github.com/freelensapp/freelens-vals-extension/releases/tag/v1.1.0)
- Kubernetes >= 1.24
- vals-operator >= 0.12.0, and >= 0.14.0 for the Refresh action

## Supported APIs

The resources of [vals-operator](https://github.com/digitalis-io/vals-operator)
v0.14.0, which are the same in v0.15.0:

| API Group      | API Version | Kind         | Scope      | Shown in     |
| -------------- | ----------- | ------------ | ---------- | ------------ |
| `digitalis.io` | v1          | `ValsSecret` | Namespaced | Vals Secrets |
| `digitalis.io` | v1beta1     | `DbSecret`   | Namespaced | DB Secrets   |

When the cluster does not serve a kind, its page says so. While the extension
is enabled, the two kinds are left out of the Custom Resources tree of the
cluster sidebar, so each of them is listed once, under Vals.

## Permissions

The pages list and watch `valssecrets` and `dbsecrets`. The details of an
object read the annotations of the `Secret` it writes, or of its custom
target, as the metadata of that one object, found by name: that needs `list`
on `secrets`, or on the kind of the target, in its namespace, and without it
the annotations are left out. Refresh patches an annotation of the
`ValsSecret`, so it needs `patch` on `valssecrets` in its namespace; without
it, a notification shows the error of the patch. Nothing else writes to the
cluster.

## Install

Open Freelens and go to Extensions (`ctrl`+`shift`+`E` or
`cmd`+`shift`+`E`). The field at the top takes a package name, the URL of a
tarball, or the path to a tarball or a directory.

### From the registry

Enter `@freelensapp/vals-extension` and press Install.

Alternatively, open the following URL in the browser to install directly:

[freelens://app/extensions/install/%40freelensapp%2Fvals-extension](freelens://app/extensions/install/%40freelensapp%2Fvals-extension)

### From a release tarball

Each [release](https://github.com/freelensapp/freelens-vals-extension/releases)
has the extension as `freelensapp-vals-extension-<version>.tgz`, with its
checksum in `freelensapp-vals-extension-<version>.tgz.sha256`. See
[Requirements](#requirements) for the release that fits your Freelens.

- Enter the URL of the `.tgz` asset and press Install. Freelens downloads the
  `.tgz.sha256` next to it and checks the tarball against it.
- Or download both files into one directory and enter the path to the `.tgz`,
  or drop the `.tgz` on the Freelens window. Freelens checks it against the
  `.tgz.sha256` next to it.

### From a directory

Build the extension (see below), then enter the path to your checkout, the
directory with `package.json`, and press Install. Freelens runs the extension
from that directory, from the files in `dist/`, and lists it as unverified.
This is how you work on the extension: see
[Development loop](#development-loop).

## Getting started

The Custom Resource Definitions of vals-operator v0.14.0 and test objects
are in `examples/`. To install the CRDs without the operator, for example on
a test cluster, run:

```sh
kubectl apply -k examples/crds
```

Then the test objects, in the namespace `vals-example`:

```sh
kubectl apply -k examples/test
```

| File                     | Objects                                                                                                                                                                                                  |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `valssecret.yaml`        | the ValsSecret `test`, which writes the Secret `test-credentials` from Vault and AWS Secrets Manager, with a template, updates the password of a PostgreSQL user, and restarts the Deployment `test-app` |
| `valssecret-target.yaml` | the ValsSecret `test-target`, which renders its data into the ConfigMap `test-config` in place of a Secret                                                                                               |
| `dbsecret.yaml`          | the DbSecret `test`, which writes the Secret `test-db-credentials` from the database secrets engine of Vault, renews the lease of the credentials, and restarts the StatefulSet `test-worker`            |

Without the operator they are not reconciled: they write no `Secret` and get
no status.

Open the cluster in Freelens. The Vals pages list the objects; the details of
the ValsSecret `test` show the references of its data, its template, its
database and the Deployment it restarts, and those of `test-target` the
ConfigMap it renders.
On a cluster where vals-operator runs with a backend, as in its
[quick start](https://github.com/digitalis-io/vals-operator#quick-start), the
details show the annotations of each written `Secret` too, and **Refresh** in
the menu of a `ValsSecret` reads its backend again: the details show the
refresh as Pending until the operator has handled it.

## Features

### Lists

- **Vals Secrets**: Name, Namespace, Secret, Data and Age. Secret is the
  `Secret` that the `ValsSecret` writes, `spec.name` or else the name of the
  object, or `-` for a custom target; Data is the number of its data keys.
- **DB Secrets**: Name, Namespace, Secret, Vault Mount, Vault Role, Renew and
  Age: the `Secret` that the `DbSecret` writes, the mount of the database
  secrets engine and the role that issue its credentials, and whether the
  operator renews their lease.

Every column sorts its list. The search matches the name of the `Secret` as
well, and in DB Secrets the mount and the role.

### Details

Each kind has a details panel in the drawer, next to what Freelens shows for
any custom resource: the conditions and the events. The printer columns of a
`ValsSecret`, Target and Ready, are left out, as Target Status and the
conditions show the same.

- **ValsSecret**:
  - the `Secret` it writes, as a link, with the annotations of the `Secret`,
    such as the time of its last update, and its type and TTL;
  - Secret Generation, the generation of the `ValsSecret` last applied to its
    `Secret`, the refresh last requested, marked Pending until the operator
    has handled it, and the one last handled (see
    [Write actions](#write-actions));
  - Data: each key with the `ref` of its source and its encoding;
  - the templates, in a read-only editor;
  - Database, for each database whose password the operator updates: its
    driver, hosts and port, the keys of the username and the password, and
    the `Secret` with the login credentials, as a link;
  - Rollout: the Deployments and StatefulSets that the operator restarts when
    the `Secret` changes, as links;
  - Target and Target Status, for a custom target: the resource it renders,
    with its mode, labels, annotations and template, and the resource
    written, as a link, with its annotations, the hash of its body and its
    last apply.
- **DbSecret**: the `Secret` it writes, as a link, with the annotations of
  the `Secret`, such as the lease of the credentials, its duration and its
  expiry, and the time of the last update; the Vault mount and role; whether
  the operator renews the lease; the templates and the rollout targets.

### Write actions

**Refresh**, an icon in the toolbar of the details of a `ValsSecret` and an
item in the menu of its row, asks vals-operator to read the backend again on
the next reconcile, without waiting for the TTL and without a change of the
spec: it sets the annotation `vals-operator.digitalis.io/refresh-requested-at`
to the current time. The `Secret`, or the custom target, is rewritten, and
its rollouts run, only when the data changed.

The action needs vals-operator v0.14.0 or newer, which records the request it
handled in `status.lastHandledRefreshAt`, after the backend was read and the
`Secret` or target written. Until then the refresh is pending: the action is
disabled, so that a click is one read of the backend, and the details show
the requested refresh as "Pending". A failed read stays pending and the
operator retries it. An older operator ignores the annotation, so there the
action stays disabled after the first click. The same happens with the
`ValsSecret` CRD of an older release, which cannot store
`status.lastHandledRefreshAt`: apply the CRD of v0.14.0 together with the
operator. When the patch fails, for example without the permission to patch
the object, a notification says why.

The action covers `ValsSecret` only. A `DbSecret` has none: a refresh there
would issue new credentials and revoke the old lease.

## Limits

- **No forms.** The extension creates no object and edits no field besides
  the refresh annotation; the editor of Freelens, or `kubectl`, does the
  rest.
- **Annotations read with the object.** The annotations of the written
  `Secret` or target are read when the details open, and again when the
  `ValsSecret` or `DbSecret` changes. A rewrite that leaves the object as it
  is, such as a read of the backend at the end of the TTL or the renewal of a
  lease, shows the next time the details open.

## Build from the source

### Prerequisites

Use [NVM](https://github.com/nvm-sh/nvm),
[mise-en-place](https://mise.jdx.dev/), or
[windows-nvm](https://github.com/coreybutler/nvm-windows) to install the
Node.js version in `.nvmrc`.

From the root of this repository:

```sh
nvm install
# or
mise install
# or
winget install CoreyButler.NVMforWindows
nvm install "$(cat .nvmrc)"
nvm use "$(cat .nvmrc)"
```

Install pnpm. `mise install` above already did, otherwise use any other
installer:

```sh
curl -fsSL https://get.pnpm.io/install.sh | sh -
# or
brew install pnpm
# or
winget install pnpm.pnpm
# or
npm install -g pnpm
```

Any recent pnpm works: in this repository it switches itself to the version
of `packageManager` in `package.json`.

### Build extension

```sh
pnpm install
pnpm build
```

The extension is built into `dist/`. To pack it into a tarball:

```sh
pnpm pack
```

One script to bump the prerelease version, build and pack the extension for
testing:

```sh
pnpm pack:dev
```

The tarball is placed in the current directory. Install it as described in
[From a release tarball](#from-a-release-tarball).

### Development loop

Install the extension from your checkout once, as described in
[From a directory](#from-a-directory), then run:

```sh
pnpm dev
```

It rebuilds the extension whenever a source file changes, and Freelens
reloads the extension after each rebuild, without a restart and without
packing. Stop it with `ctrl`+`C`.

Neither `pnpm build` nor `pnpm dev` type-checks; run `pnpm type:check` for
that. A change to `main` or `renderer` in `package.json` needs Freelens
restarted once.

To check the extension in Freelens with an AI agent, see "Checking the
Extension in Freelens Dev" in [AGENTS.md](AGENTS.md).

### Check the code

```sh
pnpm type:check
pnpm test:unit
pnpm lint:check
pnpm knip:check
```

and, for the formats that Biome does not cover:

```sh
pnpm trunk:check
```

### Integration tests

The integration tests drive Freelens dev, started from a
[freelensapp/freelens](https://github.com/freelensapp/freelens) checkout,
against a [kind](https://kind.sigs.k8s.io/) cluster. In the Freelens checkout:

```sh
pnpm dev
```

Freelens dev lists no cluster until a kubeconfig is added in Preferences >
Kubernetes > Kubeconfig Syncs. Add one with the kind cluster, for example:

```sh
kubectl config view --minify --flatten --context kind-kind > ~/kind-kind.kubeconfig
```

Then, with the kind cluster running, in the extension repository:

```sh
pnpm build
pnpm test:integration
```

The tests install the checkout in place, replacing any other installation of
the extension in Freelens dev. They delete the `valssecrets.digitalis.io` and
`dbsecrets.digitalis.io` CRDs, and with them every `ValsSecret` and
`DbSecret`, so use a kind cluster with nothing worth keeping. Without Freelens
dev or the cluster the tests are skipped.

Optional variables:

- `TEST_KIND_CLUSTER_NAME`: the kind cluster, `kind` by default, used
  through the context `kind-<name>`.
- `FREELENS_CDP_URL`: the CDP endpoint of Freelens dev,
  `http://127.0.0.1:9223` by default.
- `FREELENS_MAIN_LOG`: a log of the main process to check for errors, such
  as its `lens.log`. Without it only the renderer's errors are checked.

## License

Copyright (c) 2026 Freelens Authors.

[MIT License](https://opensource.org/licenses/MIT)
