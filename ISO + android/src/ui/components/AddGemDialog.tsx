// Ported 1:1 from the original Kotlin component (ui/components/AddGemDialog.kt)
//
// Android-only tech replaced:
//  - ActivityResultContracts.TakePicturePreview / GetContent -> expo-image-picker
//    (works in Expo Go on both platforms; needs the expo-image-picker plugin in
//    app.json so iOS standalone builds get NSCameraUsageDescription /
//    NSPhotoLibraryUsageDescription)
//  - android.graphics.Bitmap (captured preview)              -> image picker asset URI
//  - LocalClipboardManager                                   -> expo-clipboard
//  - android.widget.Toast                                    -> GemViewModel.pushToast

import { MaterialIcons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import React, { memo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SerifFont } from '../../theme';
import { useGemViewModel } from '../GemViewModel';
import {
  EmeraldGreen,
  LightBlueContainer,
  NavyPrimary,
  TextPrimary,
  TextSecondary,
} from '../../theme/colors';
import { CenteredDialog } from './Dialog';

const PHOTO_PRESETS = [
  '💎 Royal Blue Sapphire Photo',
  '🔴 Pigeon Blood Ruby Photo',
  '🟢 Vivid Colombian Emerald Photo',
  '✨ Sparkle Pink Diamond Photo',
  '🟡 Canary Yellow Gem Photo',
];

interface AddGemDialogProps {
  visible: boolean;
  onDismiss: () => void;
  onSubmitGem: (params: {
    name: string;
    type: string;
    price: number;
    carat: number;
    clarity: string;
    colorGrade: string;
    certType: string;
    certNumber: string;
    origin: string;
    description: string;
  }) => void;
}

export default memo(function AddGemDialog({
  visible,
  onDismiss,
  onSubmitGem,
}: AddGemDialogProps) {
  const { pushToast } = useGemViewModel();

  const [name, setName] = useState('');
  const [selectedType, setSelectedType] = useState('Diamond');
  const [priceStr, setPriceStr] = useState('');
  const [caratStr, setCaratStr] = useState('');
  const [clarity, setClarity] = useState('VVS1');
  const [colorGrade, setColorGrade] = useState('Fancy Vivid Blue');
  const [certType, setCertType] = useState('GIA');
  const [certNumber, setCertNumber] = useState('');
  const [origin, setOrigin] = useState('Swiss Vault Deposit');
  const [description, setDescription] = useState('');
  const [photoUrlInput, setPhotoUrlInput] = useState('');
  const [selectedPhotoPreset, setSelectedPhotoPreset] = useState(PHOTO_PRESETS[0]);
  const [capturedPhotoUri, setCapturedPhotoUri] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const launchCamera = async () => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        pushToast('Camera permission is required to take gemstone photos.');
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        quality: 1,
        mediaTypes: ['images'],
      });
      if (!result.canceled && result.assets.length > 0) {
        setCapturedPhotoUri(result.assets[0].uri);
        pushToast('Gemstone camera photo captured!');
      }
    } catch {
      pushToast('Camera unavailable.');
    }
  };

  const launchGallery = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        pushToast('Photo library permission is required to attach images.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        quality: 1,
        mediaTypes: ['images'],
      });
      if (!result.canceled && result.assets.length > 0) {
        setPhotoUrlInput(result.assets[0].uri);
        pushToast('Gemstone image attached from gallery!');
      }
    } catch {
      pushToast('Photo library unavailable.');
    }
  };

  const pasteFromClipboard = async () => {
    const clipText = await Clipboard.getStringAsync();
    if (clipText && clipText.trim().length > 0) {
      setPhotoUrlInput(clipText.trim());
      pushToast('Pasted image URL from clipboard!');
    } else {
      pushToast('Clipboard is empty or contains no URL.');
    }
  };

  const submit = () => {
    const parsedPrice = parseFloat(priceStr);
    const parsedCarat = parseFloat(caratStr);

    if (name.trim().length === 0) {
      setErrorMessage('Please enter a gemstone title.');
    } else if (isNaN(parsedPrice) || parsedPrice <= 0) {
      setErrorMessage('Please enter a valid price.');
    } else if (isNaN(parsedCarat) || parsedCarat <= 0) {
      setErrorMessage('Please enter a valid carat size.');
    } else {
      const fullDescription =
        photoUrlInput.trim().length > 0
          ? `${description} [Seller Photo: ${photoUrlInput.trim()}]`
          : `${description} [Seller Selected Visual: ${selectedPhotoPreset}]`;
      onSubmitGem({
        name,
        type: selectedType,
        price: parsedPrice,
        carat: parsedCarat,
        clarity,
        colorGrade,
        certType,
        certNumber,
        origin,
        description: fullDescription,
      });
      onDismiss();
    }
  };

  return (
    <CenteredDialog visible={visible} onDismiss={onDismiss}>
      <ScrollView style={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.content}>
          <View style={styles.iconBadge}>
            <MaterialIcons name="storefront" size={28} color={NavyPrimary} />
          </View>

          <Text style={styles.title}>List Gemstone for Sale</Text>
          <Text style={styles.subtitle}>Authorized Lumina Seller Listing Portal</Text>

          {errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}

          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Gemstone Title / Name (e.g., Royal Sapphire)"
            placeholderTextColor={TextSecondary}
            style={[styles.field, ]}
          />

          {/* Photo Selection Section */}
          <Text style={styles.sectionLabel}>GEMSTONE PHOTO / IMAGE ATTACHMENT</Text>

          {/* Camera & Gallery Action Buttons Row */}
          <View style={styles.photoButtonRow}>
            <Pressable style={styles.photoButton} onPress={launchCamera}>
              <MaterialIcons name="camera-alt" size={18} color={NavyPrimary} />
              <Text style={styles.photoButtonText}>Take Photo</Text>
            </Pressable>
            <Pressable style={styles.photoButton} onPress={launchGallery}>
              <MaterialIcons name="photo-library" size={18} color={NavyPrimary} />
              <Text style={styles.photoButtonText}>Gallery</Text>
            </Pressable>
          </View>

          {/* Captured Camera Preview Thumbnail */}
          {capturedPhotoUri && (
            <View style={styles.capturedCard}>
              <Image
                source={{ uri: capturedPhotoUri }}
                style={styles.capturedThumb}
                contentFit="cover"
              />
              <View style={styles.capturedTextWrap}>
                <Text style={styles.capturedTitle}>Camera Specimen Attached</Text>
                <Text style={styles.capturedSubtitle}>Captured in high resolution</Text>
              </View>
            </View>
          )}

          {/* Image URL Input Field with 1-Tap Paste Button */}
          <View style={styles.urlFieldWrap}>
            <TextInput
              value={photoUrlInput}
              onChangeText={setPhotoUrlInput}
              placeholder="Paste image photo URL (https://...)"
              placeholderTextColor={TextSecondary}
              style={[styles.field, styles.urlField]}
            />
            <Pressable style={styles.pasteButton} onPress={pasteFromClipboard}>
              <MaterialIcons name="content-paste" size={16} color={NavyPrimary} />
              <Text style={styles.pasteText}>Paste</Text>
            </Pressable>
          </View>

          {/* Photo Preset Chips */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.presetRow}
            contentContainerStyle={styles.presetContent}
          >
            {PHOTO_PRESETS.map((preset) => {
              const isSel = selectedPhotoPreset === preset;
              return (
                <Pressable
                  key={preset}
                  style={[
                    styles.presetChip,
                    { backgroundColor: isSel ? NavyPrimary : '#F1F5F9' },
                  ]}
                  onPress={() => setSelectedPhotoPreset(preset)}
                >
                  <Text
                    style={[styles.presetChipText, { color: isSel ? '#FFFFFF' : TextPrimary }]}
                  >
                    {preset}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <View style={styles.twoColRow}>
            <TextInput
              value={priceStr}
              onChangeText={setPriceStr}
              placeholder="Price ($ USD)"
              placeholderTextColor={TextSecondary}
              keyboardType="decimal-pad"
              style={[styles.field, styles.twoColField]}
            />
            <TextInput
              value={caratStr}
              onChangeText={setCaratStr}
              placeholder="Carat (ct)"
              placeholderTextColor={TextSecondary}
              keyboardType="decimal-pad"
              style={[styles.field, styles.twoColField]}
            />
          </View>

          <View style={styles.twoColRow}>
            <TextInput
              value={selectedType}
              onChangeText={setSelectedType}
              placeholder="Gem Type (Ruby/Diamond/etc)"
              placeholderTextColor={TextSecondary}
              style={[styles.field, styles.twoColField]}
            />
            <TextInput
              value={clarity}
              onChangeText={setClarity}
              placeholder="Clarity (FL/IF/VVS1)"
              placeholderTextColor={TextSecondary}
              style={[styles.field, styles.twoColField]}
            />
          </View>

          <View style={styles.twoColRow}>
            <TextInput
              value={colorGrade}
              onChangeText={setColorGrade}
              placeholder="Color Grade / Hue"
              placeholderTextColor={TextSecondary}
              style={[styles.field, styles.twoColField]}
            />
            <TextInput
              value={certType}
              onChangeText={setCertType}
              placeholder="Lab Cert (GIA/SSEF/AGL)"
              placeholderTextColor={TextSecondary}
              style={[styles.field, styles.twoColField]}
            />
          </View>

          <TextInput
            value={certNumber}
            onChangeText={setCertNumber}
            placeholder="Certificate Number (e.g., GIA-782910)"
            placeholderTextColor={TextSecondary}
            style={[styles.field, ]}
          />

          <TextInput
            value={origin}
            onChangeText={setOrigin}
            placeholder="Origin (e.g., Burma / Colombia / Swiss)"
            placeholderTextColor={TextSecondary}
            style={[styles.field, ]}
          />

          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="Gemstone Description & Provenance"
            placeholderTextColor={TextSecondary}
            multiline
            numberOfLines={3}
            style={[styles.field, styles.descriptionField]}
          />

          <Pressable style={styles.publishButton} onPress={submit}>
            <MaterialIcons name="add" size={18} color="#FFFFFF" />
            <Text style={styles.publishButtonText}>Publish Gemstone Listing</Text>
          </Pressable>

          <Pressable style={styles.cancelButton} onPress={onDismiss}>
            <Text style={styles.cancelText}>Cancel</Text>
          </Pressable>
        </View>
      </ScrollView>
    </CenteredDialog>
  );
});

const styles = StyleSheet.create({
  scroll: {
    maxHeight: '92%',
  },
  content: {
    padding: 20,
    alignItems: 'center',
  },
  iconBadge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: LightBlueContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    marginTop: 10,
    fontFamily: SerifFont,
    fontSize: 20,
    fontWeight: '700',
    color: NavyPrimary,
  },
  subtitle: {
    fontSize: 12,
    color: EmeraldGreen,
    fontWeight: '700',
  },
  errorText: {
    marginTop: 8,
    fontSize: 12,
    color: '#B3261E',
  },
  sectionLabel: {
    alignSelf: 'flex-start',
    marginTop: 16,
    marginBottom: 6,
    fontSize: 11,
    fontWeight: '700',
    color: TextSecondary,
  },
  photoButtonRow: {
    flexDirection: 'row',
    columnGap: 8,
    alignSelf: 'stretch',
  },
  photoButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#C3C6D4',
    paddingVertical: 10,
    columnGap: 4,
  },
  photoButtonText: {
    fontSize: 12,
    color: NavyPrimary,
  },
  capturedCard: {
    alignSelf: 'stretch',
    marginTop: 8,
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    padding: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  capturedThumb: {
    width: 90,
    height: 90,
    borderRadius: 8,
  },
  capturedTextWrap: {
    flex: 1,
    marginLeft: 12,
  },
  capturedTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: EmeraldGreen,
  },
  capturedSubtitle: {
    fontSize: 12,
    color: TextSecondary,
  },
  urlFieldWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'stretch',
    columnGap: 8,
  },
  urlField: {
    flex: 1,
  },
  pasteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: LightBlueContainer,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
    columnGap: 4,
  },
  pasteText: {
    fontSize: 11,
    fontWeight: '700',
    color: NavyPrimary,
  },
  presetRow: {
    alignSelf: 'stretch',
    marginTop: 8,
  },
  presetContent: {
    columnGap: 6,
  },
  presetChip: {
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  presetChipText: {
    fontSize: 11,
  },
  twoColRow: {
    flexDirection: 'row',
    columnGap: 8,
    alignSelf: 'stretch',
    marginTop: 10,
  },
  twoColField: {
    flex: 1,
  },
  field: {
    alignSelf: 'stretch',
    marginTop: 10,
    backgroundColor: '#FFFFFF',
    borderColor: '#D0D5DD',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#000000',
  },
  descriptionField: {
    textAlignVertical: 'top',
    minHeight: 76,
  },
  publishButton: {
    alignSelf: 'stretch',
    marginTop: 20,
    height: 50,
    backgroundColor: NavyPrimary,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    columnGap: 6,
  },
  publishButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  cancelButton: {
    alignSelf: 'stretch',
    marginTop: 8,
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#C3C6D4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    color: TextSecondary,
  },
});
