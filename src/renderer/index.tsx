/**
 * Copyright (c) Freelens Authors. All rights reserved.
 * Licensed under MIT License. See LICENSE in root directory for more information.
 */

import { Renderer } from "@freelensapp/extensions";
import { DbSecret } from "./api/db-secret/db-secret-v1beta1";
import { ValsSecret } from "./api/vals-secret/vals-secret-v1";
import { DbSecretDetails } from "./details/db-secret-details";
import { ValsSecretDetails } from "./details/vals-secret-details";
import { ValsIcon } from "./icons";
import { ValsSecretRefreshMenuItem } from "./menus/vals-secret-refresh-menu-item";
import { DbSecretsPage } from "./pages/db-secrets-page";
import { ValsSecretsPage } from "./pages/vals-secrets-page";

export default class ValsRenderer extends Renderer.LensExtension {
  kubeObjectDetailItems = [
    Renderer.K8sApi.detailsFor(ValsSecret, {
      priority: 10,
      Details: ValsSecretDetails,
    }),
    Renderer.K8sApi.detailsFor(DbSecret, {
      priority: 10,
      Details: DbSecretDetails,
    }),
  ];

  // Refresh, for a `ValsSecret` only: vals-operator v0.14.0 reads the `refresh-requested-at` annotation of a
  // `ValsSecret`. A `DbSecret` has no such action, because a refresh there would issue new credentials and revoke the
  // old lease. The host renders the item in the toolbar of the details panel and in the menu of the list.
  kubeObjectMenuItems = [
    Renderer.K8sApi.menuItemFor(ValsSecret, {
      MenuItem: ValsSecretRefreshMenuItem,
    }),
  ];

  clusterPages = [
    {
      id: "vals-secrets",
      components: {
        Page: () => <ValsSecretsPage extension={this} />,
      },
    },
    {
      id: "db-secrets",
      components: {
        Page: () => <DbSecretsPage extension={this} />,
      },
    },
  ];

  // One parent entry, which expands to the pages of the two kinds, and is active when one of them is.
  clusterPageMenus = [
    {
      id: "vals",
      title: "Vals",
      components: {
        Icon: ValsIcon,
      },
    },
    {
      id: "vals-secrets",
      parentId: "vals",
      title: ValsSecret.crd.title,
      target: { pageId: "vals-secrets" },
      components: {},
    },
    {
      id: "db-secrets",
      parentId: "vals",
      title: DbSecret.crd.title,
      target: { pageId: "db-secrets" },
      components: {},
    },
  ];

  customResources = [ValsSecret, DbSecret];

  // The printer columns that the host would show above the panel of a `ValsSecret`, although the details have both
  // values elsewhere: the kind of the target in "Target Status", and the Ready condition in the host's conditions. Both
  // are set only with `spec.target`, so without one the rows would be empty. A `DbSecret` has no printer columns.
  customResourceColumns = [
    Renderer.K8sApi.columnsFor(ValsSecret, {
      columns: {
        Target: { hidden: true },
        Ready: { hidden: true },
      },
    }),
  ];
}
