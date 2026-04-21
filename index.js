const functions = require("firebase-functions");
const admin = require("firebase-admin");
admin.initializeApp();

exports.updateBalance = functions.https.onCall(async (data, context) => {
 if (!context.auth) throw new Error("Not authenticated");

 const adminEmail = context.auth.token.email;

 const adminDoc = await admin.firestore().collection("admins").doc(adminEmail).get();
 if (!adminDoc.exists) throw new Error("Not authorized");

 const { uid, amount, type } = data;

 const ref = admin.firestore().collection("users").doc(uid);
 const doc = await ref.get();
 let user = doc.data();

 let balance = user.balance || 0;

 if (type === "credit") balance += amount;
 if (type === "debit") balance -= amount;

 await ref.set({ balance }, { merge: true });

 return { success: true };
});

exports.requestDeposit = functions.https.onCall(async (data, context) => {
 if (!context.auth) throw new Error("Not logged in");

 await admin.firestore().collection("requests").add({
   type: "deposit",
   amount: data.amount,
   userId: context.auth.uid,
   status: "pending",
   time: new Date()
 });

 return { success: true };
});

exports.requestWithdraw = functions.https.onCall(async (data, context) => {
 if (!context.auth) throw new Error("Not logged in");

 await admin.firestore().collection("requests").add({
   type: "withdraw",
   amount: data.amount,
   userId: context.auth.uid,
   status: "pending",
   time: new Date()
 });

 return { success: true };
});
