# 🎓 School Attendance Management SystemThis is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).



A modern, full-featured school attendance management system built with Next.js 14+, TypeScript, and JSON file-based storage. Features real-time attendance tracking and automated WhatsApp notifications for absent students.## Getting Started



## ✨ FeaturesFirst, run the development server:



- 📊 **Interactive Dashboard** - View all classes with real-time attendance statistics```bash

- ✅ **Quick Attendance Marking** - Mark student attendance with bulk actionsnpm run dev

- 📱 **WhatsApp Notifications** - Automatic notifications to parents when students are absent# or

- 📝 **Notification Logging** - Track all sent notifications with retry capabilityyarn dev

- 🎨 **Modern UI** - Beautiful, responsive interface with Tailwind CSS and shadcn/ui# or

- 💾 **JSON Storage** - Simple file-based storage (perfect for prototyping)pnpm dev

- 🔄 **Real-time Updates** - Live statistics and instant feedback# or

bun dev

## 🚀 Quick Start```



### Start the development server:Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

```bash

npm run devYou can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

```

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

### Open your browser:

Visit [http://localhost:3000](http://localhost:3000)## Learn More



## 🎯 How to UseTo learn more about Next.js, take a look at the following resources:



1. **View Classes Dashboard** - See all classes with attendance stats- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.

2. **Click on a Class** - View and mark student attendance- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

3. **Mark Attendance** - Use radio buttons or bulk actions

4. **Submit Attendance** - Absent students trigger WhatsApp notificationsYou can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

5. **Check Console** - View notification logs in terminal

## Deploy on Vercel

## 🔧 Configuration

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Edit `.env.local` to customize notification mode:

- `CONSOLE` - Log to terminal (default)Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

- `MOCK` - Simulate API with delays
- `TWILIO` - Send real WhatsApp messages

## 📱 Technology Stack

- Next.js 15.5.4 (App Router + Turbopack)
- TypeScript
- Tailwind CSS + shadcn/ui
- JSON file storage
- Zod validation
- Sonner toasts

## 📊 Sample Data Included

- 3 Classes (10A, 9B, 8A)
- 5 Students with parent contacts
- Ready to test immediately!

---

Built with ❤️ using GitHub Copilot
