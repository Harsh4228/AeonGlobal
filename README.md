# Aeon Global website and admin panel (aeonglobal.co.in)

Next.js, MongoDB and (optionally) Cloudinary.

## Run

1. Open `.env.local` (copy it from `.env.example` if missing) and set `ADMIN_PASSWORD` (8+ characters).
2. Make sure MongoDB is running, then:

       npm install
       npm run dev

3. Website: http://localhost:3000 · Admin: http://localhost:3000/admin

The first visit fills an empty database with the eight catalogue designs. After that, manage everything in the admin panel.

## Users

Accounts (user ID and password) are kept in the database and managed in Admin → Users.
The first one is created automatically: user ID `admin` (or `ADMIN_USERNAME`) with `ADMIN_PASSWORD`.
After that, changing those settings has no effect.

## Forgotten password

Sign-in page → **Forgot password?** → enter the recovery code (created in Admin → Settings).
If the code is lost too, run `node --env-file=.env.local scripts/reset-admin-password.mjs`.

## Cloudinary

Put `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET` in `.env.local` and restart.
New uploads then go to Cloudinary. Without them they are saved in `data/uploads/` on this computer.
For PDF catalogues, allow "PDF and ZIP files delivery" in Cloudinary's security settings.

## Putting it online

Needs a Node.js host (not GitHub Pages) and these settings there:

- `MONGODB_URI` from MongoDB Atlas (with the database name at the end, e.g. `/aeonglobal`)
- the three Cloudinary values (required: hosts like Vercel do not keep uploaded files)
- `ADMIN_PASSWORD`
- `NEXT_PUBLIC_SITE_URL`, the real address

Products you added on this computer are in the local database. Move them to Atlas with
`mongodump` / `mongorestore`, or add them online. Photos saved in `data/uploads/` must be uploaded again.

The scripts use `--webpack` because Windows Application Control blocks Next's native compiler on the original PC.
