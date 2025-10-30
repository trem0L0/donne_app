# Data Model: Donation App (minimal)

Entities and fields

- User
  - id: uuid
  - email: string (unique, indexed)
  - password_hash: string
  - role: enum('donor','association_admin')
  - created_at: timestamp

- Association
  - id: uuid
  - name: string
  - tax_id: string (optional)
  - contact_email: string
  - owner_user_id: uuid (FK -> User)

- Campaign
  - id: uuid
  - association_id: uuid (FK -> Association)
  - title: string
  - description: text
  - suggested_amounts: jsonb (array of numbers)
  - currency: string (ISO 4217)
  - active: boolean
  - created_at: timestamp

- Donation
  - id: uuid
  - campaign_id: uuid (FK -> Campaign)
  - user_id: uuid (nullable, FK -> User)
  - donor_name: string
  - donor_email: string
  - amount: decimal (scale 2)
  - currency: string
  - status: enum('pending','succeeded','failed','refunded')
  - payment_provider_id: string (provider transaction id)
  - created_at: timestamp

- Receipt
  - id: uuid (same as donation_id or separate PK)
  - donation_id: uuid (FK)
  - pdf_path: string
  - generated_at: timestamp

Relationships

- Association 1..* Campaign
- Campaign 1..* Donation
- Donation 1..1 Receipt (optional until generated)

Indexes & constraints (recommended)

- Unique index on User.email
- FK constraints for owner_user_id, association_id, campaign_id, user_id
- Partial index on Donation(status) for quick queries of pending/succeeded donations

Validation rules

- Donation.amount > 0
- Campaign.currency must be valid ISO 4217 code
- Donor email validation and optional verification when provided

Storage notes

- Sensitive fields (password_hash, donor_email if required by policy) should be encrypted or access-restricted; PII retention must follow policy.
