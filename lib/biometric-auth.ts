/**
 * Biometric Authentication Service
 * Handles fingerprint and Face ID authentication using Expo Local Authentication
 */

import * as LocalAuthentication from "expo-local-authentication";
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface BiometricAvailability {
  available: boolean;
  compatible: boolean;
  enrolled: boolean;
  types: string[];
}

export interface BiometricAuthResult {
  success: boolean;
  error?: string;
  authenticated?: boolean;
}

/**
 * Check if biometric authentication is available on the device
 */
export async function checkBiometricAvailability(): Promise<BiometricAvailability> {
  try {
    const compatible = await LocalAuthentication.hasHardwareAsync();
    const enrolled = await LocalAuthentication.isEnrolledAsync();
    const types = await LocalAuthentication.supportedAuthenticationTypesAsync();

    return {
      available: compatible && enrolled,
      compatible,
      enrolled,
      types: types.map((type: number) => {
        switch (type) {
          case LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION:
            return "Face ID";
          case LocalAuthentication.AuthenticationType.FINGERPRINT:
            return "Fingerprint";
          default:
            return "Unknown";
        }
      }),
    };
  } catch (error) {
    console.error("[Biometric] Error checking availability:", error);
    return {
      available: false,
      compatible: false,
      enrolled: false,
      types: [],
    };
  }
}

/**
 * Authenticate user with biometric
 */
export async function authenticateWithBiometric(
  reason: string = "Authenticate to access your account"
): Promise<BiometricAuthResult> {
  try {
    const availability = await checkBiometricAvailability();

    if (!availability.available) {
      return {
        success: false,
        error: "Biometric authentication not available on this device",
      };
    }

    const authenticated = await LocalAuthentication.authenticateAsync({
      disableDeviceFallback: false,
      fallbackLabel: "Use passcode",
      requireConfirmation: true,
    });

    if (authenticated.success) {
      // Store successful biometric auth time
      await AsyncStorage.setItem("biometric_auth_time", new Date().toISOString());
      return {
        success: true,
        authenticated: true,
      };
    } else {
      return {
        success: false,
        error: "Biometric authentication failed",
        authenticated: false,
      };
    }
  } catch (error) {
    console.error("[Biometric] Authentication error:", error);
    return {
      success: false,
      error: String(error),
    };
  }
}

/**
 * Enable biometric authentication for user
 */
export async function enableBiometricAuth(userId: string): Promise<boolean> {
  try {
    const availability = await checkBiometricAvailability();

    if (!availability.available) {
      return false;
    }

    // Store biometric preference
    await AsyncStorage.setItem(`biometric_enabled_${userId}`, "true");
    console.log(`[Biometric] Enabled for user ${userId}`);
    return true;
  } catch (error) {
    console.error("[Biometric] Error enabling biometric auth:", error);
    return false;
  }
}

/**
 * Disable biometric authentication for user
 */
export async function disableBiometricAuth(userId: string): Promise<boolean> {
  try {
    await AsyncStorage.removeItem(`biometric_enabled_${userId}`);
    console.log(`[Biometric] Disabled for user ${userId}`);
    return true;
  } catch (error) {
    console.error("[Biometric] Error disabling biometric auth:", error);
    return false;
  }
}

/**
 * Check if biometric auth is enabled for user
 */
export async function isBiometricAuthEnabled(userId: string): Promise<boolean> {
  try {
    const enabled = await AsyncStorage.getItem(`biometric_enabled_${userId}`);
    return enabled === "true";
  } catch (error) {
    console.error("[Biometric] Error checking if enabled:", error);
    return false;
  }
}

/**
 * Verify biometric authentication (quick check)
 */
export async function verifyBiometricAuth(
  userId: string,
  maxAge: number = 5 * 60 * 1000 // 5 minutes
): Promise<boolean> {
  try {
    const enabled = await isBiometricAuthEnabled(userId);
    if (!enabled) return false;

    const lastAuthTime = await AsyncStorage.getItem("biometric_auth_time");
    if (!lastAuthTime) return false;

    const lastAuth = new Date(lastAuthTime).getTime();
    const now = new Date().getTime();

    if (now - lastAuth > maxAge) {
      // Re-authenticate if expired
      const result = await authenticateWithBiometric();
      return result.success;
    }

    return true;
  } catch (error) {
    console.error("[Biometric] Error verifying auth:", error);
    return false;
  }
}

console.log("[Biometric] Biometric authentication service initialized");
