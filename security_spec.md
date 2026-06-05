# Security Specification - Toko Proyektor Seken (Secondhand Projector Shop)

This document outlines the security invariants, audit payloads, and test coverage for the Firestore rules.

## 1. Data Invariants

1. **Authentication Boundary**: Public users can read products, articles, videos, and shop settings. But only administrators can write to products, articles, videos, and shop settings.
2. **Order Integrity**: Standard users can create orders but cannot modify existing ones once created. Admins can read, update, and delete orders.
3. **Price & Lumens Boundary**: Products must have prices greater than 0, and lumens greater than 0.
4. **Admin Privilege Verification**: Access is checked against verified email domains or explicitly against `modys99@gmail.com` as the primary administrator, with `email_verified == true`.
5. **No Spoofing**: The admin UID/email must be verified and checked securely.

## 2. The "Dirty Dozen" Payloads

Here are 12 specific malicious payloads designed to bypass system protections, each of which must return `PERMISSION_DENIED`.

1. **Unauthenticated Product Injection**: Attempt to create a product without a valid auth token.
2. **Anonymous Product Injection**: Attempt to create a product with an anonymous or unverified user account.
3. **Malicious Admin Email Spoofing**: Attempt to create or edit a product with a spoofed email `modys99@gmail.com` but `email_verified = false`.
4. **Incorrect ID Injection**: Injecting a massive string with junk characters as a product ID.
5. **Price Poisoning (Negative Price)**: Creating a product with a price of `-100000`.
6. **Lumens Poisoning (Zero/Negative Lumens)**: Setting a projector's brightness (lumens) to `-200`.
7. **Article Title Overload**: Attempting to inject a huge 2MB string into an article's title to cause issues.
8. **Malicious Order Modification**: A standard viewer attempts to modify or delete someone else's order status from `PENDING` to `PAID` or `CANCELLED`.
9. **Order Self-Settlement**: A customer attempts to write an order where `paymentStatus = "PAID"` directly.
10. **Shop Settings hijacking**: A normal user or attacker attempts to rewrite the WhatsApp contact phone number in `shopSettings/profile` to redirect payments.
11. **Improper Timestamp Spoofing**: Attempting to set `createdAt` in a product or order to a custom client value (e.g. 5 days ago) rather than `request.time`.
12. **Ghost Field Injection (Shadow Update)**: Attempting to modify a product's state but including an arbitrary field like `customPrivilege: "supreme_admin"`.

## 3. Test Runner Schema (`firestore.rules.test.ts`)

```typescript
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, setDoc, getDoc, updateDoc } from 'firebase/firestore';

describe('Firestore Security Rules', () => {
  let testEnv: any;

  beforeAll(async () => {
    testEnv = await initializeTestEnvironment({
      projectId: 'avian-contact-9pnh2',
      firestore: {
        rules: require('fs').readFileSync('firestore.rules', 'utf8'),
      },
    });
  });

  afterAll(async () => {
    await testEnv.cleanup();
  });

  it('blocks unauthenticated product creation (Dirty Dozen #1)', async () => {
    const db = testEnv.unauthenticatedContext().firestore();
    await assertFails(
      setDoc(doc(db, 'products', 'test-p'), {
        name: 'BenQ MH535',
        price: 2500000,
        lumens: 3600,
        condition: 'Sangat Baik',
        status: 'Tersedia'
      })
    );
  });

  it('blocks anonymous product creation (Dirty Dozen #2)', async () => {
    const db = testEnv.authenticatedContext('anon-user', { email: 'anon@example.com', email_verified: false }).firestore();
    await assertFails(
      setDoc(doc(db, 'products', 'test-p'), {
        name: 'BenQ MH535',
        price: 2500000,
        lumens: 3600,
        condition: 'Sangat Baik',
        status: 'Tersedia'
      })
    );
  });

  it('blocks unverified email admin spoofing (Dirty Dozen #3)', async () => {
    const db = testEnv.authenticatedContext('spoof-uid', { email: 'modys99@gmail.com', email_verified: false }).firestore();
    await assertFails(
      setDoc(doc(db, 'products', 'test-p'), {
        name: 'BenQ MH535',
        price: 2500000,
        lumens: 3600,
        condition: 'Sangat Baik',
        status: 'Tersedia'
      })
    );
  });

  it('allows verified admin modys99@gmail.com to create products', async () => {
    const db = testEnv.authenticatedContext('admin-uid', { email: 'modys99@gmail.com', email_verified: true }).firestore();
    await assertSucceeds(
      setDoc(doc(db, 'products', 'valid-p'), {
        id: 'valid-p',
        name: 'BenQ MH535 Handal',
        brand: 'BenQ',
        price: 2500000,
        lumens: 3600,
        resolution: '1080p',
        condition: 'Sangat Baik',
        description: 'Mulus banget',
        iconName: 'Tv',
        status: 'Tersedia',
        createdAt: new Date(),
        updatedAt: new Date()
      })
    );
  });
});
```
