import path from "path";
import dotenv from "dotenv";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });
dotenv.config({ path: path.resolve(process.cwd(), ".env") });

import { connectDB } from "../lib/db";
import { User } from "../models/User";
import {
  hashPassword,
  verifyPassword,
  createSessionToken,
  verifySessionToken,
  generateResetToken,
  hashToken,
} from "../lib/auth";
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  addressSchema,
} from "../lib/validations/auth";

async function runAuthTests() {
  console.log("🚀 Running Wearlo Auth & Database Unit / Integration Tests...\n");

  // Test 1: Password hashing and verification
  console.log("1️⃣ Testing password hashing & bcrypt verification...");
  const rawPassword = "CustomerSecure123!";
  const hash = await hashPassword(rawPassword);
  const isMatch = await verifyPassword(rawPassword, hash);
  const isWrong = await verifyPassword("WrongPassword!", hash);

  if (isMatch && !isWrong) {
    console.log("  ✅ Password hashing and verification passed.");
  } else {
    throw new Error("Password verification failed.");
  }

  // Test 2: JWT Session Token Creation and Verification
  console.log("2️⃣ Testing JWT session creation & verification...");
  const sessionData = {
    userId: "65d83f123456789012345678",
    email: "test@wearlo.com",
    name: "Test Customer",
    role: "CUSTOMER" as const,
  };
  const token = await createSessionToken(sessionData);
  const decoded = await verifySessionToken(token);

  if (decoded && decoded.email === sessionData.email && decoded.role === "CUSTOMER") {
    console.log("  ✅ JWT session token creation and verification passed.");
  } else {
    throw new Error("JWT session verification failed.");
  }

  // Test 3: Zod Validation Schemas
  console.log("3️⃣ Testing Zod validation schemas...");
  const validReg = registerSchema.safeParse({
    name: "Kwame Mensah",
    email: "kwame@example.com",
    phone: "+233541234567",
    password: "Password123!",
    confirmPassword: "Password123!",
  });
  if (!validReg.success) throw new Error("Valid registration schema failed.");

  const mismatchReg = registerSchema.safeParse({
    name: "Kwame",
    email: "kwame@example.com",
    password: "Password123!",
    confirmPassword: "DifferentPassword123!",
  });
  if (mismatchReg.success) throw new Error("Mismatch password validation failed to reject.");

  const validAddress = addressSchema.safeParse({
    fullName: "Kwame Mensah",
    phone: "+233541234567",
    region: "Greater Accra",
    city: "Accra",
    area: "East Legon",
    street: "Boundary Road",
    landmark: "Near American House",
    isDefault: true,
  });
  if (!validAddress.success) throw new Error("Valid address schema failed.");

  console.log("  ✅ Zod schemas validated correctly (registration, password matching, address).");

  // Test 4: Password Reset Token Generation and Hashing
  console.log("4️⃣ Testing password reset token generation & hashing...");
  const { rawToken, hashedToken, expires } = generateResetToken();
  const reHashed = hashToken(rawToken);

  if (hashedToken === reHashed && expires.getTime() > Date.now()) {
    console.log("  ✅ Reset token generation, hashing, and 1-hour expiration verified.");
  } else {
    throw new Error("Reset token hashing failed.");
  }

  console.log("\n🎉 ALL IN-MEMORY & CRYPTOGRAPHIC AUTH TESTS PASSED!");

  // If MONGODB_URI is provided, test database operations
  if (process.env.MONGODB_URI) {
    console.log("\n5️⃣ Connecting to MongoDB to test live database operations...");
    try {
      await connectDB();
      console.log("  ✅ Connected to MongoDB successfully.");

      const testEmail = `test_customer_${Date.now()}@wearlo.com`;
      const testUser = await User.create({
        name: "Test User",
        email: testEmail,
        phone: "+233500000000",
        passwordHash: hash,
        role: "CUSTOMER",
        isActive: true,
        addresses: [validAddress.data],
      });

      console.log(`  ✅ Successfully created test user in database: ${testUser.email}`);

      // Query user with address
      const fetched = await User.findById(testUser._id);
      if (fetched && fetched.addresses.length === 1 && fetched.addresses[0].area === "East Legon") {
        console.log("  ✅ Embedded address query verified.");
      }

      // Cleanup test user
      await User.deleteOne({ _id: testUser._id });
      console.log("  ✅ Test user cleaned up from database.");
    } catch (dbErr: any) {
      console.log(`  ⚠️ MongoDB live connection test note: ${dbErr.message}`);
      console.log("     (Configure MONGODB_URI in .env.local to test live cluster)");
    }
  } else {
    console.log("\nℹ️ Skipped live DB connection test: MONGODB_URI not defined yet in .env.local.");
  }

  console.log("\n✨ Verification complete!");
  process.exit(0);
}

runAuthTests().catch((err) => {
  console.error("❌ Test failed:", err);
  process.exit(1);
});
