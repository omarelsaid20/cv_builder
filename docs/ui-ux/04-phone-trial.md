# Trial on real phones

*Written on 25 December 2026, changed on 30 December 2026: the website itself is ready to try too.*

Our tests run in Chrome and in Safari's engine on a computer. They cannot show what a real phone does with a PDF, a download or saved data. This trial can. It takes one Android phone and one iPhone.

**Do this trial before friends get the link.** The owner chose to build the website first.

## Open the page

### On the same Wi-Fi

1. On the computer, in the project folder:

   ```powershell
   npm run build:test
   ```

   ```powershell
   npm run serve -- dist-test --host
   ```

2. It prints addresses. Open the one that starts with `http://192.168.` or `http://10.` on the phone, with `lab` at the end, for example `http://192.168.1.5:4173/lab`.
3. **The same address without `lab` opens the website itself.** Its list is at the end of [what to try](#the-website).
4. Windows may ask to allow Node on the network. The owner decides. Without it, phones cannot open the page.

### For links inside WhatsApp and other apps

This needs an address on the internet. The owner does it, with their own Cloudflare account:

1. Open dash.cloudflare.com, then Workers & Pages, then create an application by dragging files.
2. Drop the folder `dist-test`.
3. Send the address, with `/lab` at the end, to yourself in each app.

The page asks search engines not to list it, but anyone with the address can open it. It holds only the two invented examples.

## What to try

Write the answer for each phone. The last line of the page shows the name of the browser. Copy it into the first row.

| Try | It is right when | Android | iPhone |
|---|---|---|---|
| Name of the browser | | | |
| Download both examples, in both languages, with the templates "واضح", "عمود ملوّن" and "مضغوط" | The PDF looks like the page. The Arabic letters join. With "مضغوط" all lines of the Arabic text are evenly dark | | |
| Look at "14 دوراً" and "جيد جداً", on the page and in the PDF, with several fonts | These words stand on the same line as the others. Our test version of Safari on Windows lifts them on the page, so please look closely on the iPhone | | |
| Copy one Arabic line and one English line out of the PDF, and paste them in a message | The words have the right order | | |
| Tap the email address in the PDF | It opens the mail app | | |
| Tap "تنزيل الملفين معاً" | Both files arrive | | |
| Save a word, close the browser, open the page again | The word is still there | | |
| Type numbers in "أرقام من لوحة المفاتيح" with the Arabic keyboard | Any answer is fine. Write down which one the page shows | | |

Then the same page from a link inside the apps you use. This needs an address on the internet:

| App | Phone | The page opens | The PDF downloads | The saved word is there after closing |
|---|---|---|---|---|
| WhatsApp | Android | | | |
| WhatsApp | iPhone | | | |
| Facebook or Messenger | Android | | | |
| Facebook or Messenger | iPhone | | | |
| Instagram | Android | | | |
| Instagram | iPhone | | | |

### The website

| Try | It is right when | Android | iPhone |
|---|---|---|---|
| Make a CV from "سيرة جديدة" to the PDF, with a photo from the camera | Nothing stops you, and the photo stands straight | | |
| Open a job and type, with the keyboard open | You see the field, and the button "تم" is easy to find | | |
| Move a section with your finger, by its dots | It goes where you let it go | | |
| Hold the phone sideways | Everything can be reached | | |
| Close the browser and open the website again | The CV is still there | | |
| "حفظ ملف للتعديل لاحقاً", send the file to a computer, and open it there | The PDF there looks the same | | |
| Make the text of the phone very large | Everything can be read and tapped | | |
| Turn on TalkBack or VoiceOver, and add one job | You hear the name of every button and field | | |

Then make one PDF in Samsung Internet and one in Firefox. Nobody has opened the website in them yet.

## What the answers change

| Answer | What we do |
|---|---|
| The Arabic PDF is wrong | We repair it and try once more. If it is still wrong, we stop and ask the owner before choosing another way to make PDFs |
| The iPhone lifts words such as "جداً" on the page | We repair the page before stage 2 |
| Only one of the two files arrives | The download window shows one button for each file |
| An app does not save or does not download | The website says so inside that app, and tells people to open it in their browser |
| The keyboard sends ٠ to ٩ | We turn them into 0 to 9, as the design says |
