// Real Supabase email/password auth screen (replaces the credential-free demo login).
// Mode toggle: Sign In / Create Account. Guest browsing remains for exploration.

import { MaterialIcons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { ProfileType } from '../../model/ProfileType';
import { SerifFont } from '../../theme';
import {
  EmeraldGreen,
  GoldAccent,
  LightBlueContainer,
  NavyPrimary,
  PassRed,
  TextPrimary,
  TextSecondary,
} from '../../theme/colors';
import { useGemViewModel } from '../GemViewModel';

type AuthMode = 'signin' | 'signup';

export default function LoginScreen() {
  const { signIn, signUp, loginAsGuest, authBusy, isBackendConfigured, authInitializing } =
    useGemViewModel();

  const [mode, setMode] = useState<AuthMode>('signin');
  const [selectedProfileType, setSelectedProfileType] = useState<ProfileType>(ProfileType.BUYER);
  const [nameInput, setNameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const validate = (): string | null => {
    const email = emailInput.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Enter a valid email address.';
    if (passwordInput.length < 6) return 'Password must be at least 6 characters.';
    if (mode === 'signup' && nameInput.trim().length === 0) {
      return 'Enter your collector name.';
    }
    return null;
  };

  const handleSubmit = async () => {
    if (authBusy) return;
    const invalid = validate();
    if (invalid) {
      setErrorMessage(invalid);
      return;
    }
    setErrorMessage(null);
    const error =
      mode === 'signup'
        ? await signUp(emailInput.trim(), passwordInput, nameInput.trim())
        : await signIn(emailInput.trim(), passwordInput);
    if (error) setErrorMessage(error);
  };

  const handleGuest = () => {
    setErrorMessage(null);
    loginAsGuest(selectedProfileType);
  };

  if (authInitializing) {
    return (
      <View style={[styles.root, styles.centered]}>
        <ActivityIndicator size="large" color={GoldAccent} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.root}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.emblem}>
          <MaterialIcons name="diamond" size={44} color={NavyPrimary} />
        </View>

        <Text style={styles.brandName}>L U M I N A</Text>
        <Text style={styles.brandTagline}>HIGH JEWELRY DISCOVERY VAULT</Text>

        <View style={styles.card}>
          <Text style={styles.cardLabel}>SELECT ACCOUNT PROFILE TYPE</Text>

          <View style={styles.profileRow}>
            <ProfileTypeChoiceCard
              title="Buyer Profile"
              description="Acquire & collect gems"
              icon="person"
              isSelected={selectedProfileType === ProfileType.BUYER}
              onPress={() => setSelectedProfileType(ProfileType.BUYER)}
            />
            <ProfileTypeChoiceCard
              title="Seller Profile"
              description="List & sell multiple gems"
              icon="storefront"
              isSelected={selectedProfileType === ProfileType.SELLER}
              onPress={() => setSelectedProfileType(ProfileType.SELLER)}
            />
          </View>

          <View style={styles.modeTabs}>
            <Pressable
              style={[styles.modeTab, mode === 'signin' && styles.modeTabActive]}
              onPress={() => {
                setMode('signin');
                setErrorMessage(null);
              }}
            >
              <Text style={[styles.modeTabText, mode === 'signin' && styles.modeTabTextActive]}>
                Sign In
              </Text>
            </Pressable>
            <Pressable
              style={[styles.modeTab, mode === 'signup' && styles.modeTabActive]}
              onPress={() => {
                setMode('signup');
                setErrorMessage(null);
              }}
            >
              <Text style={[styles.modeTabText, mode === 'signup' && styles.modeTabTextActive]}>
                Create Account
              </Text>
            </Pressable>
          </View>

          {mode === 'signup' && (
            <View style={styles.fieldWrap}>
              <Text style={styles.fieldLabel}>
                {selectedProfileType === ProfileType.BUYER
                  ? 'Full Name / Collector Name'
                  : 'Dealer / Company Name'}
              </Text>
              <TextInput
                value={nameInput}
                onChangeText={setNameInput}
                placeholder="Full Name / Collector Name"
                placeholderTextColor="#9AA1AB"
                autoCapitalize="words"
                style={styles.field}
              />
            </View>
          )}

          <View style={styles.fieldWrap}>
            <Text style={styles.fieldLabel}>Email Address</Text>
            <TextInput
              value={emailInput}
              onChangeText={setEmailInput}
              placeholder="you@example.com"
              placeholderTextColor="#9AA1AB"
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
              style={styles.field}
            />
          </View>

          <View style={styles.fieldWrap}>
            <Text style={styles.fieldLabel}>Password</Text>
            <TextInput
              value={passwordInput}
              onChangeText={setPasswordInput}
              placeholder="At least 6 characters"
              placeholderTextColor="#9AA1AB"
              autoCapitalize="none"
              secureTextEntry
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              style={styles.field}
            />
          </View>

          {errorMessage != null && (
            <View style={styles.errorBox}>
              <MaterialIcons name="error-outline" size={16} color={PassRed} />
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          )}

          {!isBackendConfigured && (
            <Text style={styles.configNote}>
              Backend not configured — add EXPO_PUBLIC_SUPABASE_URL and
              EXPO_PUBLIC_SUPABASE_ANON_KEY to your .env (see AGENTS.md). Guest browsing still
              works.
            </Text>
          )}

          <Pressable
            style={[styles.enterButton, (authBusy || !isBackendConfigured) && styles.enterButtonDisabled]}
            onPress={handleSubmit}
            disabled={authBusy || !isBackendConfigured}
          >
            {authBusy ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <Text style={styles.enterButtonText}>
                  {mode === 'signin'
                    ? selectedProfileType === ProfileType.BUYER
                      ? 'Sign In as Buyer'
                      : 'Sign In as Seller Dealer'
                    : selectedProfileType === ProfileType.BUYER
                      ? 'Create Buyer Account'
                      : 'Create Seller Dealer Account'}
                </Text>
                <MaterialIcons name="arrow-forward" size={18} color="#FFFFFF" />
              </>
            )}
          </Pressable>

          <Text style={styles.vipPass} onPress={handleGuest}>
            Or continue instantly as a demo guest
          </Text>
        </View>

        <View style={styles.footer}>
          <MaterialIcons name="shield" size={16} color={EmeraldGreen} />
          <Text style={styles.footerText}>
            Sign in securely with Supabase — purchases are processed by Stripe
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function ProfileTypeChoiceCard({
  title,
  description,
  icon,
  isSelected,
  onPress,
}: {
  title: string;
  description: string;
  icon: string;
  isSelected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={[styles.profileChoice, isSelected && styles.profileChoiceSelected]}
      onPress={onPress}
    >
      <MaterialIcons
        name={icon as any}
        size={24}
        color={isSelected ? NavyPrimary : TextSecondary}
      />
      <Text style={[styles.profileChoiceTitle, isSelected && styles.profileChoiceTitleSelected]}>
        {title}
      </Text>
      <Text style={styles.profileChoiceDescription}>{description}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: NavyPrimary,
  },
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    flexGrow: 1,
    padding: 24,
    alignItems: 'center',
  },
  emblem: {
    marginTop: 40,
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: LightBlueContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: {
    marginTop: 20,
    fontFamily: SerifFont,
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 6,
  },
  brandTagline: {
    marginTop: 4,
    fontSize: 11,
    color: GoldAccent,
    letterSpacing: 2,
    fontWeight: '700',
  },
  card: {
    marginTop: 32,
    alignSelf: 'stretch',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
  },
  cardLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: TextSecondary,
    letterSpacing: 1,
  },
  profileRow: {
    marginTop: 12,
    flexDirection: 'row',
    columnGap: 10,
  },
  profileChoice: {
    flex: 1,
    backgroundColor: '#F7F9FB',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    padding: 12,
    alignItems: 'flex-start',
  },
  profileChoiceSelected: {
    backgroundColor: LightBlueContainer,
    borderWidth: 2,
    borderColor: NavyPrimary,
  },
  profileChoiceTitle: {
    marginTop: 6,
    fontSize: 13,
    fontWeight: '700',
    color: TextPrimary,
  },
  profileChoiceTitleSelected: {
    color: NavyPrimary,
  },
  profileChoiceDescription: {
    marginTop: 2,
    fontSize: 10,
    color: TextSecondary,
  },
  modeTabs: {
    marginTop: 14,
    flexDirection: 'row',
    backgroundColor: '#F0F2F5',
    borderRadius: 12,
    padding: 4,
  },
  modeTab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 9,
  },
  modeTabActive: {
    backgroundColor: '#FFFFFF',
  },
  modeTabText: {
    fontSize: 13,
    fontWeight: '700',
    color: TextSecondary,
  },
  modeTabTextActive: {
    color: NavyPrimary,
  },
  fieldWrap: {
    marginTop: 12,
  },
  fieldLabel: {
    marginBottom: 6,
    fontSize: 12,
    fontWeight: '600',
    color: TextPrimary,
  },
  field: {
    borderWidth: 1,
    borderColor: '#D0D5DD',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#000000',
    backgroundColor: '#FFFFFF',
  },
  errorBox: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 6,
    backgroundColor: 'rgba(211,47,47,0.08)',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  errorText: {
    flex: 1,
    fontSize: 12,
    color: PassRed,
    fontWeight: '600',
  },
  configNote: {
    marginTop: 12,
    fontSize: 11,
    lineHeight: 16,
    color: TextSecondary,
  },
  enterButton: {
    marginTop: 24,
    height: 52,
    borderRadius: 14,
    backgroundColor: NavyPrimary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    columnGap: 8,
  },
  enterButtonDisabled: {
    opacity: 0.5,
  },
  enterButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  vipPass: {
    marginTop: 12,
    textAlign: 'center',
    fontSize: 12,
    color: TextSecondary,
  },
  footer: {
    marginTop: 24,
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 6,
  },
  footerText: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.8)',
  },
});