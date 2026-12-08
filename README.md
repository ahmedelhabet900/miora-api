![Miora landing page](docs/preview.png)

*The Miora app, the front end this API serves.*

# Miora API

The REST API behind [Miora](https://miora-smoky.vercel.app/), an Arabic-language web app that helps university students understand addiction and look after their mental health.

Node.js, Express and MongoDB. Every route answers JSON.

## Features

- Registration with email OTP verification, sent through the Brevo API
- Login with a JWT access token and a refresh token
- Password reset by OTP, and OTP resend with a 60-second cooldown per email
- Profile for the signed-in user, plus an admin-only delete user route
- Notes module: a user's own entries, scoped to their token

## Endpoints

| Method | Route | Access |
| --- | --- | --- |
| POST | `/user/Register` | public |
| POST | `/user/verify-otp` | public |
| POST | `/user/resend-otp` | public |
| POST | `/user/login` | public |
| POST | `/user/forgot-password` | public |
| POST | `/user/reset-password` | public |
| POST | `/user/refresh-token` | public |
| GET | `/user/profile` | signed in |
| DELETE | `/user/deletUser/:id` | admin |
| GET | `/notes` | signed in |
| POST | `/notes` | signed in |
| GET | `/notes/:id` | signed in |
| PATCH | `/notes/:id` | signed in |
| DELETE | `/notes/:id` | signed in |

## Stack

Node.js, Express 4, MongoDB with Mongoose, JWT, Joi for request validation, bcrypt for passwords, Nodemailer with the Brevo API for email, crypto-js for field encryption.

## Run it locally

```bash
git clone https://github.com/ahmedelhabet900/miora-api.git
cd miora-api
npm install
npm start
```

Add a `.env` file with your MongoDB connection string, JWT secrets and Brevo email credentials.

## Front end

The app this serves: https://miora-smoky.vercel.app/ (React, Vite, MUI)
