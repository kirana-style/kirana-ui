---
title: Input OTP
description: Accessible one-time password component with copy-paste functionality.
section: components
variants:
  [
    react/kirana,
    react/base,
    react/aria,
    react/uisdk,
    vue/kirana,
    vue/ark,
    vue/reka,
    vue/uisdk,
    svelte/kirana,
    svelte/ark,
    svelte/bits,
    svelte/uisdk,
    solid/kirana,
    solid/ark,
    solid/uisdk,
    angular/kirana,
    angular/ng,
    angular/uisdk,
  ]
keywords:
  [input otp, one-time password, code, form, component, base, aria, ark, vue]
---

# Input OTP

<!-- ::preview item="input-otp-demo" height="360" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## About

<!-- ::start:only react/base,react/aria,react/uisdk -->

Input OTP is built on top of [input-otp](https://github.com/guilhermerodz/input-otp) by [@guilherme_rodz](https://twitter.com/guilherme_rodz).

<!-- ::end:only -->

<!-- ::start:only vue/ark -->

Input OTP is built on Ark UI's [Pin Input](https://ark-ui.com/vue/docs/components/pin-input).

<!-- ::end:only -->

<!-- ::start:only svelte/ark -->

Input OTP is built on Ark UI's [Pin Input](https://ark-ui.com/svelte/docs/components/pin-input).

<!-- ::end:only -->

<!-- ::start:only solid/ark -->

Input OTP is built on Ark UI's [Pin Input](https://ark-ui.com/solid/docs/components/pin-input).

<!-- ::end:only -->

<!-- ::start:only vue/reka -->

Input OTP is built on Reka UI's [Pin Input](https://reka-ui.com/docs/components/pin-input).

<!-- ::end:only -->

<!-- ::start:only svelte/bits -->

Input OTP is built on Bits UI's [PIN Input](https://bits-ui.com/docs/components/pin-input).

<!-- ::end:only -->

<!-- ::start:only vue/uisdk -->

Input OTP is built on UI SDK's [OTP Input](https://ui-sdk.dev/docs/vue/components/otp-input).

<!-- ::end:only -->

<!-- ::start:only svelte/uisdk -->

Input OTP is built on UI SDK's [OTP Input](https://ui-sdk.dev/docs/svelte/components/otp-input).

<!-- ::end:only -->

<!-- ::start:only solid/uisdk -->

Input OTP is built on UI SDK's [OTP Input](https://ui-sdk.dev/docs/solid/components/otp-input).

<!-- ::end:only -->

<!-- ::start:only angular/uisdk -->

Input OTP is built on UI SDK's [OTP Input](https://ui-sdk.dev/docs/angular/components/otp-input).

<!-- ::end:only -->

<!-- ::start:only angular/ng -->

Input OTP is the registry's own on Angular, built as [input-otp](https://github.com/guilhermerodz/input-otp) is: one transparent input over the slots takes what is typed, pasted or filled in.

<!-- ::end:only -->

<!-- ::start:only react/kirana,vue/kirana,svelte/kirana,solid/kirana,angular/kirana -->

Input OTP is built on Kirana Primitives' [One-Time Code](/docs/primitives/components/otp).

<!-- ::end:only -->

## Installation

<!-- ::installation name="input-otp" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Usage

```tsx
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp"
```

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk -->

```tsx
<InputOTP maxLength={6}>
  <InputOTPGroup>
    <InputOTPSlot index={0} />
    <InputOTPSlot index={1} />
    <InputOTPSlot index={2} />
  </InputOTPGroup>
  <InputOTPSeparator />
  <InputOTPGroup>
    <InputOTPSlot index={3} />
    <InputOTPSlot index={4} />
    <InputOTPSlot index={5} />
  </InputOTPGroup>
</InputOTP>
```

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk -->

```vue
<template>
  <InputOTP :max-length="6">
    <InputOTPGroup>
      <InputOTPSlot :index="0" />
      <InputOTPSlot :index="1" />
      <InputOTPSlot :index="2" />
    </InputOTPGroup>
    <InputOTPSeparator />
    <InputOTPGroup>
      <InputOTPSlot :index="3" />
      <InputOTPSlot :index="4" />
      <InputOTPSlot :index="5" />
    </InputOTPGroup>
  </InputOTP>
</template>
```

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk -->

```svelte
<InputOTP maxLength={6}>
  <InputOTPGroup>
    <InputOTPSlot index={0} />
    <InputOTPSlot index={1} />
    <InputOTPSlot index={2} />
  </InputOTPGroup>
  <InputOTPSeparator />
  <InputOTPGroup>
    <InputOTPSlot index={3} />
    <InputOTPSlot index={4} />
    <InputOTPSlot index={5} />
  </InputOTPGroup>
</InputOTP>
```

<!-- ::end:only -->

<!-- ::start:only solid/kirana,solid/ark,solid/uisdk -->

```tsx
<InputOTP maxLength={6}>
  <InputOTPGroup>
    <InputOTPSlot index={0} />
    <InputOTPSlot index={1} />
    <InputOTPSlot index={2} />
  </InputOTPGroup>
  <InputOTPSeparator />
  <InputOTPGroup>
    <InputOTPSlot index={3} />
    <InputOTPSlot index={4} />
    <InputOTPSlot index={5} />
  </InputOTPGroup>
</InputOTP>
```

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

```ts
import { Component } from "@angular/core"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp"

@Component({
  selector: "app-example",
  imports: [InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot],
  template: `
    <div kuiInputOTP [maxLength]="6">
      <div kuiInputOTPGroup>
        <div kuiInputOTPSlot [index]="0"></div>
        <div kuiInputOTPSlot [index]="1"></div>
        <div kuiInputOTPSlot [index]="2"></div>
      </div>
      <div kuiInputOTPSeparator></div>
      <div kuiInputOTPGroup>
        <div kuiInputOTPSlot [index]="3"></div>
        <div kuiInputOTPSlot [index]="4"></div>
        <div kuiInputOTPSlot [index]="5"></div>
      </div>
    </div>
  `,
})
export class Example {}
```

<!-- ::end:only -->

## Composition

Use the following composition to build an `InputOTP`:

```text
InputOTP
├── InputOTPGroup
│   ├── InputOTPSlot
│   ├── InputOTPSlot
│   └── InputOTPSlot
├── InputOTPSeparator
├── InputOTPGroup
│   ├── InputOTPSlot
│   ├── InputOTPSlot
│   └── InputOTPSlot
├── InputOTPSeparator
└── InputOTPGroup
    ├── InputOTPSlot
    └── InputOTPSlot
```

## Pattern

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk -->

Use the `pattern` prop to define a custom pattern for the OTP input.

<!-- ::end:only -->

<!-- ::start:only react/base,react/aria,react/uisdk -->

```tsx
import { REGEXP_ONLY_DIGITS_AND_CHARS } from "input-otp"

;<InputOTP maxLength={6} pattern={REGEXP_ONLY_DIGITS_AND_CHARS}>
  ...
</InputOTP>
```

<!-- ::end:only -->

<!-- ::start:only react/kirana -->

On Kirana Primitives the patterns come with the component: `import { REGEXP_ONLY_DIGITS_AND_CHARS } from "@/components/ui/input-otp"`.

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk -->

Use `type` to say what the input takes: `"numeric"`, `"alphabetic"` or `"alphanumeric"`, letters and digits when it is left out.

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

Use `type` to say what the input takes: `"numeric"`, `"alphabetic"` or `"alphanumeric"`, any character when it is left out.

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk -->

```tsx
<InputOTP maxLength={6} type="numeric">
  ...
</InputOTP>
```

<!-- ::end:only -->

<!-- ::preview item="input-otp-pattern" height="360" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Separator

Use the `<InputOTPSeparator />` component to add a separator between input groups.

<!-- ::preview item="input-otp-separator" height="360" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Disabled

Use the `disabled` prop to disable the input.

<!-- ::preview item="input-otp-disabled" height="360" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Controlled

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk -->

Use the `value` and `onChange` props to control the input value.

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk -->

Use `v-model` to control the input value.

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk -->

Use the `value` and `onValueChange` props to control the input value: `onValueChange` is given `{ value }`.

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

Use `[(value)]` to control the input value.

<!-- ::end:only -->

<!-- ::preview item="input-otp-controlled" height="360" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Invalid

Use `aria-invalid` on the slots to show an error state.

<!-- ::preview item="input-otp-invalid" height="360" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Four Digits

A common pattern for PIN codes. This uses the `pattern={REGEXP_ONLY_DIGITS}` prop.

<!-- ::preview item="input-otp-four-digits" height="360" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Alphanumeric

Use `REGEXP_ONLY_DIGITS_AND_CHARS` to accept both letters and numbers.

<!-- ::preview item="input-otp-alphanumeric" height="360" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Form

<!-- ::preview item="input-otp-form" height="480" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## RTL

To set the direction, see [Right to left](/docs/design-system/rtl).

<!-- ::preview item="input-otp-rtl" height="360" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" direction="rtl" -->

## API Reference

<!-- ::start:only react/base,react/aria,react/uisdk -->

See the [input-otp](https://input-otp.rodz.dev) documentation for more information.

<!-- ::end:only -->

<!-- ::start:only vue/ark -->

See the [Ark UI Pin Input](https://ark-ui.com/vue/docs/components/pin-input#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only svelte/ark -->

See the [Ark UI Pin Input](https://ark-ui.com/svelte/docs/components/pin-input#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only solid/ark -->

See the [Ark UI Pin Input](https://ark-ui.com/solid/docs/components/pin-input#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only vue/reka -->

See the [Reka UI Pin Input](https://reka-ui.com/docs/components/pin-input#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only svelte/bits -->

See the [Bits UI PIN Input](https://bits-ui.com/docs/components/pin-input#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only vue/uisdk -->

See the [UI SDK OTP Input](https://ui-sdk.dev/docs/vue/components/otp-input) documentation.

<!-- ::end:only -->

<!-- ::start:only svelte/uisdk -->

See the [UI SDK OTP Input](https://ui-sdk.dev/docs/svelte/components/otp-input) documentation.

<!-- ::end:only -->

<!-- ::start:only solid/uisdk -->

See the [UI SDK OTP Input](https://ui-sdk.dev/docs/solid/components/otp-input) documentation.

<!-- ::end:only -->

<!-- ::start:only angular/uisdk -->

See the [UI SDK OTP Input](https://ui-sdk.dev/docs/angular/components/otp-input) documentation.

<!-- ::end:only -->

<!-- ::start:only react/kirana,vue/kirana,svelte/kirana,solid/kirana,angular/kirana -->

See Kirana Primitives' [One-Time Code](/docs/primitives/components/otp) for the parts it is built on.

<!-- ::end:only -->

Every part takes Kirana's `sx` in place of `className`: a style, or an array of them, merged with the part's own.

<!-- ::start:only angular/ng -->

Angular's is the registry's own, drawn as the `input-otp` package React's is built on draws it (one input over the slots): `maxLength`, `[(value)]` or `defaultValue`, `type` (`numeric`, `alphanumeric`, `alphabetic`), `disabled`, and `complete` once every slot is filled.

<!-- ::end:only -->
