---
title: Toast
description: A succinct message that is displayed temporarily.
section: components
variants:
  [
    react/kirana,
    react/base,
    react/uisdk,
    vue/kirana,
    vue/ark,
    vue/reka,
    vue/uisdk,
    svelte/kirana,
    svelte/ark,
    svelte/uisdk,
    solid/kirana,
    solid/ark,
    solid/uisdk,
    angular/kirana,
    angular/ng,
    angular/uisdk,
  ]
keywords:
  [toast, notification, component, base, ark, vue, svelte, solid, angular]
---

# Toast

<!-- ::preview item="toast-demo" height="300" combinations="react/kirana,react/base,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Installation

<!-- ::installation name="toast" combinations="react/kirana,react/base,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

Then add the `Toaster` component to your root layout:

<!-- ::start:only react/kirana -->

The words Toast writes itself are props, each read from the [labels provider](/docs/design-system/labels) when it is not given, and in English when there is none.

| Part         | Prop    | Default           | Labels key    |
| ------------ | ------- | ----------------- | ------------- |
| `ToastClose` | `label` | `"Close toast"`   | `toast.close` |
| `Toaster`    | `label` | `"Notifications"` | `toast.label` |

`Toaster`'s `label` names the region that holds the toasts.

<!-- ::end:only -->

<!-- ::start:only react/base,react/uisdk -->

The words Toast writes itself are props, each read from the [labels provider](/docs/design-system/labels) when it is not given, and in English when there is none.

| Part         | Prop    | Default         | Labels key    |
| ------------ | ------- | --------------- | ------------- |
| `ToastClose` | `label` | `"Close toast"` | `toast.close` |

<!-- ::end:only -->

<!-- ::start:only vue/kirana,svelte/kirana,solid/kirana -->

The words Toast writes itself are props, each read from the [labels provider](/docs/design-system/labels) when it is not given, and in English when there is none.

| Part      | Prop         | Default           | Labels key    |
| --------- | ------------ | ----------------- | ------------- |
| `Toaster` | `closeLabel` | `"Close toast"`   | `toast.close` |
| `Toaster` | `label`      | `"Notifications"` | `toast.label` |

`Toaster` draws each toast's close button, so it names them all, and `label` names the region that holds the toasts.

<!-- ::end:only -->

<!-- ::start:only vue/ark,vue/reka,vue/uisdk,svelte/ark,svelte/uisdk,solid/ark,solid/uisdk -->

The words Toast writes itself are props, each read from the [labels provider](/docs/design-system/labels) when it is not given, and in English when there is none.

| Part      | Prop         | Default         | Labels key    |
| --------- | ------------ | --------------- | ------------- |
| `Toaster` | `closeLabel` | `"Close toast"` | `toast.close` |

`Toaster` draws each toast's close button, so it names them all.

<!-- ::end:only -->

<!-- ::start:only angular/ng,angular/kirana -->

The words Toast writes itself are inputs, each read from the [labels provider](/docs/design-system/labels) when it is not given, and in English when there is none.

| Part                | Input        | Default           | Labels key    |
| ------------------- | ------------ | ----------------- | ------------- |
| `kui-toast-toaster` | `closeLabel` | `"Close toast"`   | `toast.close` |
| `kui-toast-toaster` | `label`      | `"Notifications"` | `toast.label` |

The toaster draws each toast's close button, and `label` names the region that holds the toasts.

<!-- ::end:only -->

<!-- ::start:only angular/uisdk -->

The words Toast writes itself are inputs, each read from the [labels provider](/docs/design-system/labels) when it is not given, and in English when there is none.

| Part                | Input        | Default         | Labels key    |
| ------------------- | ------------ | --------------- | ------------- |
| `kui-toast-toaster` | `closeLabel` | `"Close toast"` | `toast.close` |

The toaster draws each toast's close button, so it names them all.

<!-- ::end:only -->
