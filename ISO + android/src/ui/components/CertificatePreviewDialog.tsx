// Ported 1:1 from the original Kotlin component (ui/components/CertificatePreviewDialog.kt)
//
// android.widget.Toast -> GemViewModel.pushToast (unified in-app toast overlay)

import { MaterialIcons } from '@expo/vector-icons';
import React, { memo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Gemstone } from '../../model/Gemstone';
import { SerifFont } from '../../theme';
import {
  EmeraldContainer,
  EmeraldGreen,
  LightBlueContainer,
  NavyPrimary,
  TextPrimary,
  TextSecondary,
} from '../../theme/colors';
import { useGemViewModel } from '../GemViewModel';
import ProgressiveGemImage from './ProgressiveGemImage';

interface CertificatePreviewDialogProps {
  gem: Gemstone;
  visible: boolean;
  onDismiss: () => void;
}

export default memo(function CertificatePreviewDialog({
  gem,
  visible,
  onDismiss,
}: CertificatePreviewDialogProps) {
  const { pushToast, purchasedGems, certificates } = useGemViewModel();
  const [isZoomed, setIsZoomed] = useState(false);

  const owned = purchasedGems.some((g) => g.id === gem.id);
  const certificate = certificates.find((c) => c.gem_slug === gem.id);
  const reportNo = certificate?.report_no ?? gem.certificateNumber;
  const issuedAt = certificate
    ? new Date(certificate.issued_at).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onDismiss}>
      <View style={styles.root}>
        {/* Top Header Controls Bar */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.verifiedCircle}>
              <MaterialIcons
                name={owned ? 'verified' : 'lock'}
                size={20}
                color={owned ? '#B8860B' : TextSecondary}
              />
            </View>
            <View>
              <Text style={styles.headerTitle}>
                {owned ? 'Verified Certificate Record' : 'Certificate Locked'}
              </Text>
              <Text style={styles.headerSubtitle}>Report #{reportNo}</Text>
            </View>
          </View>

          <View style={styles.headerActions}>
            <Pressable onPress={() => setIsZoomed(!isZoomed)} accessibilityLabel="Toggle Zoom">
              <MaterialIcons name="fullscreen" size={24} color={NavyPrimary} />
            </Pressable>
            <Pressable onPress={onDismiss} accessibilityLabel="Close Certificate">
              <MaterialIcons name="close" size={24} color={NavyPrimary} />
            </Pressable>
          </View>
        </View>

        <View style={styles.divider} />

        {!owned ? (
          <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
            <View style={styles.lockedCard}>
              <MaterialIcons name="lock" size={44} color={NavyPrimary} />
              <Text style={styles.lockedTitle}>Purchase to Unlock This Record</Text>
              <Text style={styles.lockedText}>
                Once you acquire {gem.name}, a verified Lumina certificate with a unique report
                number will be issued to your vault automatically. The preview shown here is the
                gem's catalog record, not a lab document.
              </Text>
              <Text style={styles.lockedNote}>
                {gem.certType} serial #{gem.certificateNumber} • recorded on your account after
                payment
              </Text>
            </View>
          </ScrollView>
        ) : (
          <>
            {/* Scrollable Authentic Certificate Sheet Document */}
            <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
              {/* Certificate Document Body Frame (Gold Embossed Border Style) */}
              <View style={styles.docFrame}>
                <View style={styles.docBody}>
                  {/* Gold Stamp Header Seal */}
                  <View style={styles.seal}>
                    <MaterialIcons name="security" size={28} color="#B8860B" />
                  </View>

                  <Text style={styles.instituteName}>
                    {gem.certType.toUpperCase()} GEMOLOGICAL INSTITUTE
                  </Text>
                  <Text style={styles.reportTitle}>
                    DIGITAL GEMSTONE PROVENANCE RECORD
                  </Text>

                  {/* High-Resolution Gemstone Specimen Preview */}
                  <View style={[styles.specimenBox, { height: isZoomed ? 280 : 190 }]}>
                    <ProgressiveGemImage gem={gem} />

                    {/* Watermark Badge Overlay */}
                    <View style={styles.watermark}>
                      <MaterialIcons name="check-circle" size={12} color={EmeraldGreen} />
                      <Text style={styles.watermarkText}>VERIFIED VAULT RECORD</Text>
                    </View>
                  </View>

                  {/* Identification Bar */}
                  <View style={styles.idBar}>
                    <View>
                      <Text style={styles.idLabel}>REGISTRATION NUMBER</Text>
                      <Text style={styles.idValue}>{reportNo}</Text>
                    </View>
                    <View style={styles.idRight}>
                      <Text style={styles.idLabel}>SECURITY STATUS</Text>
                      <Text style={[styles.idValue, { color: EmeraldGreen }]}>VERIFIED</Text>
                    </View>
                  </View>

                  {/* Specifications Matrix */}
                  <Text style={styles.sectionHeader}>LABORATORY ANALYSIS RESULTS</Text>
                  <CertRow label="Species / Variety" value={gem.name} />
                  <CertRow label="Mineral Type" value={gem.type} />
                  <CertRow label="Carat Weight" value={`${gem.carat} ct`} />
                  <CertRow label="Color Grade" value={gem.colorGrade} />
                  <CertRow label="Clarity Grade" value={gem.clarity} />
                  <CertRow label="Cut & Symmetry" value={`${gem.cutGrade} (${gem.polish}/${gem.symmetry})`} />
                  <CertRow label="Dimensions" value={gem.dimensions} />
                  <CertRow label="Geographic Origin" value={gem.origin} />
                  <CertRow label="Fluorescence" value={gem.fluorescence} />
                  <CertRow label="Laser Inscription" value={`#${gem.certificateNumber}`} />

                  {/* Verification Stamp & QR Code Section */}
                  <View style={styles.qrBox}>
                    <MaterialIcons name="qr-code-2" size={52} color={NavyPrimary} />
                    <View style={styles.qrTextWrap}>
                      <Text style={styles.qrTitle}>Verified by Lumina Vault</Text>
                      <Text style={styles.qrSubtitle}>
                        Issued {issuedAt ?? 'after payment confirmation'} • ownership recorded on
                        your secured account
                      </Text>
                    </View>
                  </View>

                  {/* Issued To Signature */}
                  <View style={styles.signatureRow}>
                    <View>
                      <Text style={styles.signLabel}>ISSUED TO</Text>
                      <Text style={styles.signName}>Your Lumina Vault Account</Text>
                      <Text style={styles.signRole}>Verified purchase record</Text>
                    </View>

                    <View style={styles.signedChip}>
                      <MaterialIcons name="lock" size={12} color={EmeraldGreen} />
                      <Text style={styles.signedText}>VERIFIED</Text>
                    </View>
                  </View>
                </View>
              </View>
            </ScrollView>

            {/* Action Buttons at bottom */}
            <View style={styles.actionRow}>
              <Pressable
                style={styles.actionButton}
                onPress={() =>
                  pushToast(`Sharing certificate #${reportNo} is not implemented yet.`)
                }
              >
                <MaterialIcons name="share" size={18} color={NavyPrimary} />
                <Text style={styles.actionButtonText}>Share</Text>
              </Pressable>

              <Pressable
                style={[styles.actionButton, styles.downloadButton]}
                onPress={() =>
                  pushToast(`PDF generation for #${reportNo} is not implemented yet.`)
                }
              >
                <MaterialIcons name="download" size={18} color="#FFFFFF" />
                <Text style={[styles.actionButtonText, { color: '#FFFFFF' }]}>
                  Download PDF
                </Text>
              </Pressable>
            </View>
          </>
        )}
      </View>
    </Modal>
  );
});

function CertRow({ label, value }: { label: string; value: string }) {
  return (
    <View>
      <View style={styles.certRow}>
        <Text style={styles.certLabel}>{label}</Text>
        <Text style={styles.certValue}>{value}</Text>
      </View>
      <View style={styles.certDivider} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    padding: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F9FAFC',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  verifiedCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(212,175,55,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: NavyPrimary,
  },
  headerSubtitle: {
    fontSize: 11,
    color: TextSecondary,
  },
  headerActions: {
    flexDirection: 'row',
    columnGap: 8,
  },
  divider: {
    height: 1,
    backgroundColor: '#ECEEF0',
    marginHorizontal: 16,
    marginVertical: 8,
  },
  scroll: {
    flex: 1,
    backgroundColor: '#F9FAFC',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 24,
  },
  docFrame: {
    borderWidth: 2,
    borderColor: '#D4AF37',
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  lockedCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 28,
    alignItems: 'center',
    marginTop: 8,
  },
  lockedTitle: {
    marginTop: 12,
    fontFamily: SerifFont,
    fontSize: 17,
    fontWeight: '700',
    color: NavyPrimary,
    textAlign: 'center',
  },
  lockedText: {
    marginTop: 8,
    fontSize: 13,
    lineHeight: 20,
    color: TextSecondary,
    textAlign: 'center',
  },
  lockedNote: {
    marginTop: 12,
    fontSize: 11,
    color: TextSecondary,
    textAlign: 'center',
  },
  docBody: {
    padding: 20,
    alignItems: 'center',
  },
  seal: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FFFDF0',
    borderWidth: 1,
    borderColor: '#D4AF37',
    alignItems: 'center',
    justifyContent: 'center',
  },
  instituteName: {
    marginTop: 10,
    fontFamily: SerifFont,
    fontSize: 16,
    fontWeight: '700',
    color: NavyPrimary,
    letterSpacing: 1.5,
    textAlign: 'center',
  },
  reportTitle: {
    fontSize: 11,
    fontWeight: '600',
    color: '#B8860B',
    letterSpacing: 1,
    textAlign: 'center',
  },
  specimenBox: {
    marginTop: 16,
    alignSelf: 'stretch',
    backgroundColor: '#F7F9FC',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  watermark: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.65)',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    columnGap: 4,
  },
  watermarkText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '700',
  },
  idBar: {
    marginTop: 16,
    alignSelf: 'stretch',
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: LightBlueContainer,
    borderRadius: 8,
    padding: 12,
  },
  idRight: {
    alignItems: 'flex-end',
  },
  idLabel: {
    fontSize: 9,
    color: TextSecondary,
  },
  idValue: {
    fontSize: 14,
    fontWeight: '800',
    color: NavyPrimary,
  },
  sectionHeader: {
    marginTop: 16,
    alignSelf: 'stretch',
    fontSize: 11,
    fontWeight: '700',
    color: NavyPrimary,
    letterSpacing: 1,
  },
  certRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 5,
  },
  certLabel: {
    fontSize: 12,
    color: TextSecondary,
    marginRight: 8,
  },
  certValue: {
    fontSize: 12,
    fontWeight: '700',
    color: TextPrimary,
    flex: 1,
    textAlign: 'right',
  },
  certDivider: {
    height: 1,
    backgroundColor: '#F0F2F5',
  },
  qrBox: {
    marginTop: 20,
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 12,
  },
  qrTextWrap: {
    flex: 1,
    marginLeft: 12,
  },
  qrTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: NavyPrimary,
  },
  qrSubtitle: {
    fontSize: 11,
    color: TextSecondary,
  },
  signatureRow: {
    marginTop: 16,
    alignSelf: 'stretch',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  signLabel: {
    fontSize: 9,
    color: TextSecondary,
  },
  signName: {
    fontFamily: SerifFont,
    fontSize: 13,
    fontWeight: '700',
    color: NavyPrimary,
  },
  signRole: {
    fontSize: 10,
    color: TextSecondary,
  },
  signedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: EmeraldContainer,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    columnGap: 4,
  },
  signedText: {
    fontSize: 9,
    fontWeight: '700',
    color: EmeraldGreen,
  },
  actionRow: {
    flexDirection: 'row',
    columnGap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#F9FAFC',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#C3C6D4',
    paddingVertical: 12,
    columnGap: 6,
  },
  downloadButton: {
    backgroundColor: NavyPrimary,
    borderWidth: 0,
  },
  actionButtonText: {
    fontSize: 13,
    color: NavyPrimary,
  },
});
