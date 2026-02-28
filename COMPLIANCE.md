# Compliance Checklist

## UI Compliance

### ✅ No inline styles were used
All styling is done exclusively through Tailwind CSS utility classes. No `style={{}}` props are used anywhere in the frontend codebase.

### ✅ No raw HTML form elements were used
All form elements use shadcn/ui components:
- `<Input>` instead of `<input>`
- `<Select>`, `<SelectTrigger>`, `<SelectContent>`, `<SelectItem>` instead of `<select>` / `<option>`
- `<Button>` instead of `<button>`
- `<Textarea>` instead of `<textarea>`
- `<Label>` instead of `<label>`

### ✅ Add and Edit reuse the same form component
Both Add and Edit equipment functionality use the single `EquipmentForm.tsx` component. The form detects whether `equipment` prop is provided:
- If `equipment` is `null` → Add mode
- If `equipment` is an `Equipment` object → Edit mode (pre-populated)

## Database Compliance

### ✅ Equipment types are not hardcoded in the database schema
Equipment types are stored in the `equipment_types` table. The schema supports adding, modifying, or removing types via SQL without any code changes. The application dynamically loads types from the database via the `/api/equipment-types` endpoint.

## Business Rule Compliance

### ✅ Business rules are enforced in the backend

**Rule 1: Equipment cannot be marked as Active if Last Cleaned Date is older than 30 days**
- Enforced in `EquipmentService.validateStatusRule()`
- The backend returns HTTP 422 with a meaningful error message
- The UI displays this error message to the user via a toast notification

**Rule 2: When a maintenance record is added, equipment status becomes Active and Last Cleaned Date updates**
- Enforced in `MaintenanceService.createMaintenance()`
- Both the status change and date update happen atomically within a single `@Transactional` method
- The frontend refreshes the equipment list after successful maintenance logging
