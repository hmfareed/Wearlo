"use server";

import { connectDB } from "@/lib/db";
import { User, IUser } from "@/models/User";
import {
  hashPassword,
  verifyPassword,
  setSessionCookie,
  clearSession,
  getSession,
  generateResetToken,
  hashToken,
} from "@/lib/auth";
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  addressSchema,
  type RegisterInput,
  type LoginInput,
  type ForgotPasswordInput,
  type ResetPasswordInput,
  type AddressInput,
} from "@/lib/validations/auth";

export interface ActionResult<T = unknown> {
  success: boolean;
  message?: string;
  error?: string;
  data?: T;
}

/**
 * Register a new customer
 */
export async function registerCustomerAction(
  input: RegisterInput
): Promise<ActionResult<{ userId: string; email: string; name: string }>> {
  try {
    const validated = registerSchema.safeParse(input);
    if (!validated.success) {
      return {
        success: false,
        error: validated.error.errors[0]?.message || "Invalid input data.",
      };
    }

    await connectDB();

    const existingUser = await User.findOne({ email: validated.data.email });
    if (existingUser) {
      return {
        success: false,
        error: "An account with this email address already exists.",
      };
    }

    const passwordHash = await hashPassword(validated.data.password);

    const newUser = await User.create({
      name: validated.data.name,
      email: validated.data.email,
      phone: validated.data.phone || undefined,
      passwordHash,
      role: "CUSTOMER",
      isActive: true,
      addresses: [],
    });

    // Create session cookie
    await setSessionCookie({
      userId: newUser._id.toString(),
      email: newUser.email,
      name: newUser.name,
      role: "CUSTOMER",
    });

    return {
      success: true,
      message: "Account created successfully.",
      data: {
        userId: newUser._id.toString(),
        email: newUser.email,
        name: newUser.name,
      },
    };
  } catch (err: any) {
    console.error("Register Error:", err);
    return {
      success: false,
      error: "An unexpected error occurred while creating your account.",
    };
  }
}

/**
 * Customer Login
 */
export async function loginCustomerAction(
  input: LoginInput
): Promise<ActionResult<{ userId: string; email: string; name: string; role: string }>> {
  try {
    const validated = loginSchema.safeParse(input);
    if (!validated.success) {
      return {
        success: false,
        error: validated.error.errors[0]?.message || "Invalid input data.",
      };
    }

    await connectDB();

    const user = await User.findOne({ email: validated.data.email });
    if (!user) {
      return {
        success: false,
        error: "Invalid email or password.",
      };
    }

    if (!user.isActive) {
      return {
        success: false,
        error: "Your account has been deactivated. Please contact support.",
      };
    }

    const isMatch = await verifyPassword(validated.data.password, user.passwordHash);
    if (!isMatch) {
      return {
        success: false,
        error: "Invalid email or password.",
      };
    }

    // Set Session Cookie
    await setSessionCookie({
      userId: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
    });

    return {
      success: true,
      message: "Logged in successfully.",
      data: {
        userId: user._id.toString(),
        email: user.email,
        name: user.name,
        role: user.role,
      },
    };
  } catch (err: any) {
    console.error("Login Error:", err);
    return {
      success: false,
      error: "An error occurred while logging in. Please try again.",
    };
  }
}

/**
 * Admin Login (Dedicated route & validation for ADMIN role only)
 */
export async function adminLoginAction(
  input: LoginInput
): Promise<ActionResult<{ userId: string; email: string; name: string }>> {
  try {
    const validated = loginSchema.safeParse(input);
    if (!validated.success) {
      return {
        success: false,
        error: validated.error.errors[0]?.message || "Invalid input.",
      };
    }

    await connectDB();

    const user = await User.findOne({ email: validated.data.email });
    if (!user || user.role !== "ADMIN") {
      return {
        success: false,
        error: "Invalid administrator credentials.",
      };
    }

    if (!user.isActive) {
      return {
        success: false,
        error: "This administrator account is disabled.",
      };
    }

    const isMatch = await verifyPassword(validated.data.password, user.passwordHash);
    if (!isMatch) {
      return {
        success: false,
        error: "Invalid administrator credentials.",
      };
    }

    // Set Admin Session
    await setSessionCookie({
      userId: user._id.toString(),
      email: user.email,
      name: user.name,
      role: "ADMIN",
    });

    return {
      success: true,
      message: "Admin authentication successful.",
      data: {
        userId: user._id.toString(),
        email: user.email,
        name: user.name,
      },
    };
  } catch (err: any) {
    console.error("Admin Login Error:", err);
    return {
      success: false,
      error: "An error occurred during admin authentication.",
    };
  }
}

/**
 * Logout
 */
export async function logoutAction(): Promise<ActionResult> {
  try {
    await clearSession();
    return {
      success: true,
      message: "Logged out successfully.",
    };
  } catch (err: any) {
    console.error("Logout Error:", err);
    return {
      success: false,
      error: "Failed to log out.",
    };
  }
}

/**
 * Forgot Password Request
 */
export async function forgotPasswordAction(
  input: ForgotPasswordInput
): Promise<ActionResult<{ resetLink?: string }>> {
  try {
    const validated = forgotPasswordSchema.safeParse(input);
    if (!validated.success) {
      return {
        success: false,
        error: validated.error.errors[0]?.message || "Invalid email address.",
      };
    }

    await connectDB();

    const user = await User.findOne({ email: validated.data.email });
    
    // Always return success message to prevent user enumeration attacks
    if (!user) {
      return {
        success: true,
        message: "If an account exists with this email, a password reset link has been sent.",
      };
    }

    const { rawToken, hashedToken, expires } = generateResetToken();

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpire = expires;
    await user.save();

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const resetUrl = `${appUrl}/auth/reset-password?token=${rawToken}`;

    console.log(`🔑 Password Reset Link for ${user.email}: ${resetUrl}`);

    // TODO: Send email using Resend when RESEND_API_KEY is configured
    // For development and testing, returning the link in non-production mode
    const isDev = process.env.NODE_ENV !== "production";

    return {
      success: true,
      message: "If an account exists with this email, a password reset link has been sent.",
      data: isDev ? { resetLink: resetUrl } : undefined,
    };
  } catch (err: any) {
    console.error("Forgot Password Error:", err);
    return {
      success: false,
      error: "An error occurred while processing your request.",
    };
  }
}

/**
 * Reset Password using Token
 */
export async function resetPasswordAction(
  input: ResetPasswordInput
): Promise<ActionResult> {
  try {
    const validated = resetPasswordSchema.safeParse(input);
    if (!validated.success) {
      return {
        success: false,
        error: validated.error.errors[0]?.message || "Invalid input data.",
      };
    }

    await connectDB();

    const hashedToken = hashToken(validated.data.token);

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: new Date() },
    }).select("+resetPasswordToken +resetPasswordExpire");

    if (!user) {
      return {
        success: false,
        error: "Password reset link is invalid or has expired. Please request a new one.",
      };
    }

    const newPasswordHash = await hashPassword(validated.data.newPassword);

    user.passwordHash = newPasswordHash;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    return {
      success: true,
      message: "Password reset successfully! You can now log in with your new password.",
    };
  } catch (err: any) {
    console.error("Reset Password Error:", err);
    return {
      success: false,
      error: "An error occurred while resetting your password.",
    };
  }
}

/**
 * Get Current Authenticated User with Profile & Saved Addresses
 */
export async function getCurrentUserAction(): Promise<ActionResult<any>> {
  try {
    const session = await getSession();
    if (!session) {
      return {
        success: false,
        error: "Not authenticated.",
      };
    }

    await connectDB();
    const user = await User.findById(session.userId)
      .select("-passwordHash -resetPasswordToken -resetPasswordExpire")
      .lean();

    if (!user) {
      return {
        success: false,
        error: "User not found.",
      };
    }

    return {
      success: true,
      data: {
        ...user,
        _id: (user._id as any).toString(),
      },
    };
  } catch (err: any) {
    console.error("Get Current User Error:", err);
    return {
      success: false,
      error: "Failed to fetch user data.",
    };
  }
}

/**
 * Add a new shipping address
 */
export async function addAddressAction(
  input: AddressInput
): Promise<ActionResult<any>> {
  try {
    const session = await getSession();
    if (!session) {
      return {
        success: false,
        error: "You must be logged in to manage addresses.",
      };
    }

    const validated = addressSchema.safeParse(input);
    if (!validated.success) {
      return {
        success: false,
        error: validated.error.errors[0]?.message || "Invalid address data.",
      };
    }

    await connectDB();
    const user = await User.findById(session.userId);
    if (!user) {
      return {
        success: false,
        error: "User not found.",
      };
    }

    // If marked as default, unset other defaults
    if (validated.data.isDefault) {
      user.addresses.forEach((addr) => {
        addr.isDefault = false;
      });
    }

    // If first address, make it default automatically
    const isFirst = user.addresses.length === 0;

    user.addresses.push({
      ...validated.data,
      isDefault: isFirst || validated.data.isDefault,
    });

    await user.save();

    return {
      success: true,
      message: "Address added successfully.",
      data: user.addresses,
    };
  } catch (err: any) {
    console.error("Add Address Error:", err);
    return {
      success: false,
      error: "Failed to save address.",
    };
  }
}

/**
 * Delete a shipping address
 */
export async function deleteAddressAction(
  addressId: string
): Promise<ActionResult<any>> {
  try {
    const session = await getSession();
    if (!session) {
      return {
        success: false,
        error: "Authentication required.",
      };
    }

    await connectDB();
    const user = await User.findById(session.userId);
    if (!user) {
      return {
        success: false,
        error: "User not found.",
      };
    }

    user.addresses = user.addresses.filter(
      (addr: any) => addr._id.toString() !== addressId
    );

    await user.save();

    return {
      success: true,
      message: "Address deleted successfully.",
      data: user.addresses,
    };
  } catch (err: any) {
    console.error("Delete Address Error:", err);
    return {
      success: false,
      error: "Failed to delete address.",
    };
  }
}

/**
 * Update Customer Profile (Name & Phone)
 */
export async function updateCustomerProfileAction(input: {
  name: string;
  phone?: string;
}): Promise<ActionResult> {
  try {
    const session = await getSession();
    if (!session) {
      return { success: false, error: "Authentication required." };
    }

    if (!input.name || input.name.trim().length < 2) {
      return { success: false, error: "Full name must be at least 2 characters." };
    }

    await connectDB();
    await User.findByIdAndUpdate(session.userId, {
      name: input.name.trim(),
      phone: input.phone ? input.phone.trim() : undefined,
    });

    return {
      success: true,
      message: "Profile updated successfully.",
    };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to update profile." };
  }
}

/**
 * Change Customer Password
 */
export async function changeCustomerPasswordAction(input: {
  currentPassword: string;
  newPassword: string;
}): Promise<ActionResult> {
  try {
    const session = await getSession();
    if (!session) {
      return { success: false, error: "Authentication required." };
    }

    if (!input.newPassword || input.newPassword.length < 8) {
      return { success: false, error: "New password must be at least 8 characters long." };
    }

    await connectDB();
    const user = await User.findById(session.userId);
    if (!user) {
      return { success: false, error: "User not found." };
    }

    const isMatch = await verifyPassword(input.currentPassword, user.passwordHash);
    if (!isMatch) {
      return { success: false, error: "Current password is incorrect." };
    }

    user.passwordHash = await hashPassword(input.newPassword);
    await user.save();

    return {
      success: true,
      message: "Password updated successfully.",
    };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to update password." };
  }
}

