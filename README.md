# FutsalHub

A futsal booking website. Players book hourly slots, owners manage their futsal.
Made with Next.js (pages and API) and MySQL (database).

## How to run

1. Start MySQL.
2. Only the first time on a new computer: run `db/schema.sql` in MySQL Workbench, and create `.env.local`:

   ```
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=futsal_hub
   AUTH_SECRET=any_long_text
   ```

3. `npm install` (first time only)
4. `npm run dev` and open http://localhost:3000

## CRUD: where to find it

| Operation | What the user does | SQL | File |
|---|---|---|---|
| Create | Player books a slot | `INSERT INTO bookings` | `app/api/bookings/route.ts` (POST) |
| Read | Player or owner sees bookings | `SELECT ... FROM bookings` | `app/api/bookings/route.ts` (GET) |
| Update | Owner changes prices or location | `UPDATE pricing`, `UPDATE futsals` | `app/api/futsals/[id]/route.ts` (PUT) |
| Delete | Player cancels a booking | `DELETE FROM bookings` | `app/api/bookings/route.ts` (DELETE) |

## How one click works

Page (`app/futsals/[id]/page.tsx`) -> `api("POST", "/api/bookings")` -> `app/api/bookings/route.ts` -> `query("INSERT ...")` -> MySQL

Every feature follows this same path.

## Folders

- `app/.../page.tsx` - the pages the user sees
- `app/api/.../route.ts` - server code that runs the SQL
- `components/` - navigation bar and map
- `lib/db.ts` - MySQL connection and the `query()` function
- `lib/auth.ts` - password hash and login cookie
- `lib/validate.ts` - password rules and location check
- `lib/helpers.ts` - small date and time functions
- `db/schema.sql` - the four tables

## Demo order (about 5 minutes)

1. Register an owner (Create). Show the 7 default prices.
2. Change the Monday price and save (Update).
3. Log out and register a player. Open the futsal and book a slot (Create).
4. Open My bookings (Read), then cancel the booking (Delete).
5. Book again, log in as the owner and show the booking history and total.

## Questions the examiner may ask

**How do you stop double booking?**
The `bookings` table has a UNIQUE key on futsal, date and hour. MySQL rejects the second insert and we show "That slot was just booked."

**Why is the price saved inside the booking?**
So old bookings keep their price when the owner changes it later.

**What happens when an owner deletes the account?**
`ON DELETE CASCADE` makes MySQL delete the futsal, prices and bookings too.

**Why the `?` in the SQL?**
Values are sent separately from the SQL, which prevents SQL injection.

**Why a transaction in register?**
The user, the futsal and 7 prices must all be saved, or none of them.

**How does the site know who is logged in?**
Login saves a cookie with the user id and a signature. `getUser()` checks it on each request.
