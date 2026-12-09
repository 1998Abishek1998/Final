# WinkleMedia

A company social network built with the MERN stack. Companies register and an admin approves them. Owners add their employees, and employees share posts, comment, chat in real time and make WebRTC video calls.

## Features

- Company registration with admin approval and email notification
- Roles: admin, company owner, employee
- Posts with images, likes and comments inside each company
- Profanity filter on posts
- Profiles with profile and cover pictures, and user search
- Friend invitations (accept / reject)
- Real-time 1:1 chat with a typing indicator and online status
- Audio and video calls, screen sharing, and accept / reject for incoming calls

## Tech Stack

- **Frontend:** React, TypeScript, Redux, Material UI, styled-components
- **Realtime:** Socket.io (chat and call signaling), simple-peer (WebRTC)
- **Backend:** Node.js, Express, Joi
- **Database:** MongoDB (Mongoose)
- **Auth:** JWT, bcrypt
- **Email:** Nodemailer

## Getting Started

```bash
git clone git@github.com:1998Abishek1998/Final.git
cd Final
```

### Environment

```bash
cp server/.env.example server/.env   # fill in MongoDB, JWT and email values
cp client/.env.example client/.env   # REACT_APP_API_URL, e.g. http://localhost:8080
```

### Run manually

```bash
cd server && npm install && npm run dev   # API on :8080
cd client && npm install && npm start     # app on :3000
```

### Run with Docker

```bash
docker-compose up --build
```

## Documentation

See [PROJECT.md](PROJECT.md) for the architecture, API routes, data models and roadmap.

## Author

**Abishek Timsina** · [GitHub @1998Abishek1998](https://github.com/1998Abishek1998)

## License

MIT, see [LICENSE](LICENSE).
