import React, { useEffect, useMemo, useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  Modal,
  Linking,
  StyleSheet,
  I18nManager,
  ActivityIndicator,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { StatusBar } from "expo-status-bar";

I18nManager.allowRTL(true);
I18nManager.forceRTL(true);

const API_URL = "https://example.com/api/assets";
const CACHE_KEY = "@ibdaa_assets_cache_v1";

type CategoryItem = {
  id: string;
  titleAr: string;
  titleEn: string;
  accent: string;
};

type AssetItem = {
  id: string;
  categoryId: string;
  title: string;
  description: string;
  downloadUrl: string;
  featured?: boolean;
  downloads?: number;
};

const CATEGORIES: CategoryItem[] = [
  { id: "fonts", titleAr: "خطوط نادرة", titleEn: "Rare Fonts", accent: "#22d3ee" },
  { id: "xml", titleAr: "مشاريع XML", titleEn: "XML Projects", accent: "#a855f7" },
  { id: "am-filters", titleAr: "فلاتر Alight Motion", titleEn: "AM Filters", accent: "#38bdf8" },
  { id: "polarr", titleAr: "فلاتر Polarr", titleEn: "Polarr Filters", accent: "#c084fc" },
  { id: "text-motion", titleAr: "حركات نصوص نادرة", titleEn: "Rare Text Motion", accent: "#2dd4bf" },
  { id: "backgrounds", titleAr: "خلفيات للتصميم", titleEn: "Design Backgrounds", accent: "#818cf8" },
  { id: "stock-video", titleAr: "فيديوهات بدون حقوق", titleEn: "Stock Videos", accent: "#06b6d4" },
  { id: "black-screen", titleAr: "ملحقات الشاشة السوداء", titleEn: "Black Screen", accent: "#9333ea" },
  { id: "rap-effects", titleAr: "تأثيرات راب نادرة", titleEn: "Rap Effects", accent: "#f43f5e" },
  { id: "random-motion", titleAr: "حركات عشوائية Alight Motion", titleEn: "Random Motion", accent: "#6366f1" },
];

const FALLBACK_ASSETS: AssetItem[] = [
  {
    id: "1",
    categoryId: "fonts",
    title: "حزمة خطوط عنوان عربية 2026",
    description: "خطوط نادرة بصيغة TTF/OTF مناسبة للملصقات والريلز.",
    downloadUrl: "https://example.com/fonts.zip",
    featured: true,
    downloads: 1240,
  },
  {
    id: "2",
    categoryId: "xml",
    title: "مشروع انتقالات سينمائي XML",
    description: "مشروع جاهز للتعديل السريع داخل Alight Motion.",
    downloadUrl: "https://example.com/project.xml",
    featured: true,
    downloads: 980,
  },
];

export default function App() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [assets, setAssets] = useState<AssetItem[]>(FALLBACK_ASSETS);
  const [loading, setLoading] = useState(false);
  const [activeAsset, setActiveAsset] = useState<AssetItem | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const cached = await AsyncStorage.getItem(CACHE_KEY);
        if (cached) setAssets(JSON.parse(cached));

        setLoading(true);
        const res = await fetch(API_URL);
        if (res.ok) {
          const data: AssetItem[] = await res.json();
          if (Array.isArray(data) && data.length > 0) {
            setAssets(data);
            await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(data));
          }
        }
      } catch {
        // يعتمد على الكاش المحلي أو البيانات الافتراضية عند انقطاع الشبكة
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filteredCategories = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return CATEGORIES;
    return CATEGORIES.filter(
      (c) =>
        c.titleAr.toLowerCase().includes(q) ||
        c.titleEn.toLowerCase().includes(q)
    );
  }, [search]);

  const categoryAssets = useMemo(() => {
    if (!selectedCategory) return [];
    return assets.filter((a) => a.categoryId === selectedCategory);
  }, [assets, selectedCategory]);

  const currentCategoryObj = CATEGORIES.find((c) => c.id === selectedCategory);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <Text style={styles.title}>إبداع ستوديو</Text>
        {loading && <ActivityIndicator color="#22d3ee" />}
      </View>

      <TextInput
        value={search}
        onChangeText={setSearch}
        placeholder="ابحث عن ملحقات التصميم والمونتاج..."
        placeholderTextColor="#94a3b8"
        style={styles.searchInput}
      />

      <FlatList
        data={filteredCategories}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.card, { borderColor: item.accent }]}
            onPress={() => setSelectedCategory(item.id)}
          >
            <View style={[styles.dot, { backgroundColor: item.accent }]} />
            <Text style={styles.cardTitle}>{item.titleAr}</Text>
            <Text style={styles.cardSub}>{item.titleEn}</Text>
          </TouchableOpacity>
        )}
      />

      <Modal visible={!!selectedCategory} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{currentCategoryObj?.titleAr}</Text>
              <TouchableOpacity onPress={() => setSelectedCategory(null)}>
                <Text style={styles.closeBtn}>إغلاق</Text>
              </TouchableOpacity>
            </View>

            <FlatList
              data={categoryAssets}
              keyExtractor={(item) => item.id}
              ListEmptyComponent={
                <Text style={styles.emptyText}>لا توجد عناصر في هذا القسم حاليًا.</Text>
              }
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.assetRow}
                  onPress={() => setActiveAsset(item)}
                >
                  <Text style={styles.assetTitle}>{item.title}</Text>
                  <Text style={styles.assetDesc} numberOfLines={2}>
                    {item.description}
                  </Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>

      <Modal visible={!!activeAsset} animationType="fade" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.previewBox}>
            <Text style={styles.modalTitle}>{activeAsset?.title}</Text>
            <Text style={styles.assetDesc}>{activeAsset?.description}</Text>
            <TouchableOpacity
              style={styles.downloadBtn}
              onPress={() => {
                if (activeAsset?.downloadUrl) {
                  Linking.openURL(activeAsset.downloadUrl);
                }
              }}
            >
              <Text style={styles.downloadText}>تحميل الملحق</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setActiveAsset(null)}>
              <Text style={styles.closeBtn}>رجوع</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#120d21" },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  title: { color: "#f8fafc", fontSize: 22, fontWeight: "700" },
  searchInput: {
    backgroundColor: "#1e1636",
    color: "#f8fafc",
    margin: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#33265c",
    textAlign: "right",
  },
  listContent: { paddingHorizontal: 12, paddingBottom: 24 },
  row: { justifyContent: "space-between" },
  card: {
    flex: 1,
    margin: 6,
    padding: 14,
    borderRadius: 16,
    backgroundColor: "#1b1430",
    borderWidth: 1,
    minHeight: 112,
    justifyContent: "space-between",
  },
  dot: { width: 10, height: 10, borderRadius: 5 },
  cardTitle: { color: "#f8fafc", fontSize: 15, fontWeight: "700", marginTop: 8 },
  cardSub: { color: "#94a3b8", fontSize: 11 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    backgroundColor: "#19122d",
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 18,
    maxHeight: "78%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  modalTitle: { color: "#f8fafc", fontSize: 18, fontWeight: "700" },
  closeBtn: { color: "#22d3ee", fontSize: 15, fontWeight: "600" },
  assetRow: {
    backgroundColor: "#241942",
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
  },
  assetTitle: { color: "#f8fafc", fontSize: 15, fontWeight: "700" },
  assetDesc: { color: "#cbd5e1", fontSize: 13, marginTop: 4 },
  emptyText: { color: "#94a3b8", textAlign: "center", marginVertical: 24 },
  previewBox: {
    margin: 20,
    backgroundColor: "#1b1430",
    borderRadius: 18,
    padding: 20,
    gap: 14,
    borderWidth: 1,
    borderColor: "#4c1d95",
  },
  downloadBtn: {
    backgroundColor: "#7c3aed",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  downloadText: { color: "#fff", fontWeight: "700", fontSize: 15 },
});
