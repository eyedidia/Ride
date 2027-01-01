# Ride — מערכת ניהול רכיבות

מערכת לקבוצת רכיבה שרבים מחבריה עיוורים או כבדי ראייה. נגישות היא דרישת בסיס, לא תוספת.

- **האתר החי:** https://eyedidia.github.io/Ride/index.html (דף הכניסה)
- **הענף החי:** `feature/supabase-backend`

## ⚠️ לפני כל שינוי

**האתר החי מתפרסם מ-`feature/supabase-backend`, לא מ-`main`.**

`main` מכיל גרסה ישנה שעובדת מול Google Apps Script וגיליון. יש בו workflow שמפרסם לאתר בכל push, ולכן **מיזוג ל-`main` מחליף את האתר החי בגרסה הישנה**. כך קרה ב-1.1.2027, בין 20:09 ל-21:24.

- PR נפתח מול `feature/supabase-backend`.
- לבדיקה מה חי: Deployments → `github-pages` במאגר. השורה העליונה מציגה ענף ו-commit.
- בדיקה מהירה: הקובץ [`shared/supabase-client.js`](https://eyedidia.github.io/Ride/shared/supabase-client.js) נטען מהאתר רק בגרסה הנכונה.

## מבנה

```
דפדפן (GitHub Pages)
  └─ shared/supabase-client.js   apiGet / callAPI
       ├─ Supabase (bicycle-club)   טבלאות ופונקציות RPC
       └─ Edge Function: notify     מייל (SMTP) ו-WhatsApp (Green API)
```

אין תהליך build: הקבצים במאגר הם מה שעולה לאתר.

| קובץ | תפקיד |
|---|---|
| `index.html` | כניסה: טלפון ושם מלא |
| `rider.html` | רכיבות, היסטוריה, אנשי קשר |
| `profile.html` | עריכת פרטים אישיים |
| `admin.html` | ניהול רוכבים, אירועים, שיבוצים, אופניים, בדיקות והגדרות |
| `shared/supabase-client.js` | כל הגישה לנתונים; כתובת הפרויקט מוגדרת כאן |
| `shared/admin-common.js` | תפקידי ניהול, חלונות והודעות |
| `shared/large-text.css`, `.js` | פריסה וניווט בגופן מוגדל |
| `shared/display-settings.css`, `.js` | כפתור "תצוגה": גודל טקסט, צבעים, תנועה |
| `accessibility.js` | תוספות לקוראי מסך במסך הכניסה |
| `supabase/schema.sql` | טבלאות והרשאות קריאה |
| `supabase/rpc.sql` | פונקציות הכתיבה והכניסה |
| `supabase/edge-functions/notify` | נוסחי המיילים והשליחה |
| `supabase/edge-functions/exam-reminders` | תזכורות על בדיקות ארגומטריות |
| `migrate.*`, `compare.*` | כלים מהמעבר מהגיליון ל-Supabase |

הקבצים ב-`supabase/` אינם מתפרסמים אוטומטית. שינוי בהם דורש הרצה או פריסה ב-Supabase, וייתכן שהגרסה שם שונה מזו שבמאגר.

## נתונים

פרויקט Supabase: `bicycle-club` (`gritbcrdxpeycnxrlulp`).

טבלאות: `riders`, `events`, `registrations`, `bikes`, `maintenance`, `smtp_settings`, `whatsapp_settings`. התצוגה `riders_view` מוסיפה גיל וסטטוס בדיקה; תוקף בדיקה הוא שנה מתאריך הבדיקה.

## מיילים

הדף קורא ל-`callAPI('sendEmail', { type, payload })`, והפונקציה `notify` בונה את הנוסח לפי `type` ושולחת.

- פרטי השרת נשמרים ב-`smtp_settings` ומוגדרים בדף הניהול, תחת הגדרות.
- השליחה מתבצעת ברקע: תשובת הצלחה פירושה "נכנס לתור", לא "נשלח". שגיאות מופיעות רק בלוגים של `notify`.
- ב-Gmail נדרשת **סיסמת אפליקציה**. שינוי סיסמת החשבון מבטל אותה, ואז המיילים נפסקים בלי הודעה בדף.

## כללי נגישות לקוד חדש

- לא `width` / `height` קבועים על אלמנט עם טקסט, אלא `min-width` / `min-height`.
- לא `font-size` על `html`: זה מבטל את גודל הגופן שהמשתמש בחר.
- צבעים דרך משתנים בלבד, אחרת הם לא מתחלפים בערכה בהירה ובניגודיות גבוהה.
- טקסט לבן רק על `--accent-fill`, `--accent2-fill`, `--red-fill`.
- לבדוק בגופן מערכת של 200%, ועם VoiceOver או TalkBack.
