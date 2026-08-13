// screens/BookOpinions.tsx
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StatusBar,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import Navbar from "@/components/navbar";
import { opinionService, Opinion } from "@/services/opinionService";
import { useApi } from "@/Hook/Useapi";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface Review {
  id: string;
  userName: string;
  userAvatar: string;
  userLevel: string;
  rating: number;
  comment: string;
  date: string;
}

export default function BookOpinions() {
  const [comment, setComment] = useState("");
  const [rating, setRating] = useState(0);
  const [activeTab, setActiveTab] = useState("Opiniones");
  const [reviews, setReviews] = useState<Review[]>([]);
  const [userId, setUserId] = useState<number | null>(null);
  const [bookId] = useState<number>(1); // Obtener del contexto/params
  const [loading, setLoading] = useState(false);

  // Hook para crear opinión
  const createOpinionMutation = useApi(opinionService.createOpinion, {
    onSuccess: (data) => {
      Alert.alert("Éxito", "Tu opinión ha sido publicada");
      setComment("");
      setRating(0);
      fetchOpinions();
    },
    onError: (error) => {
      console.error("Error al crear opinión:", error);
      Alert.alert("Error", "No se pudo publicar la opinión");
    },
  });

  // Obtener opiniones del libro
  const fetchOpinions = async () => {
    try {
      setLoading(true);
      const opiniones = await opinionService.getOpinionesByLibro(bookId);
      // Mapear opiniones a Review
      const mappedReviews = opiniones.map((op) => ({
        id: op.id_opinion.toString(),
        userName: "Usuario " + op.id_usuario,
        userAvatar: `https://i.pravatar.cc/150?img=${op.id_usuario}`,
        userLevel: "Booker✓",
        rating: op.puntuacion,
        comment: op.comentario || op.texto,
        date: new Date(op.fecha_creacion || op.fecha).toLocaleDateString(),
      }));
      setReviews(mappedReviews);
    } catch (error) {
      console.error("Error cargando opiniones:", error);
    } finally {
      setLoading(false);
    }
  };

  // Obtener ID del usuario del AsyncStorage
  const getUserId = async () => {
    try {
      const id = await AsyncStorage.getItem("userId");
      if (id) {
        setUserId(parseInt(id, 10));
      }
    } catch (error) {
      console.error("Error obteniendo userId:", error);
    }
  };

  // Efecto inicial
  useEffect(() => {
    getUserId();
    fetchOpinions();
  }, []);

  // Manejar envío de opinión
  const handleSubmitOpinion = async () => {
    if (!userId) {
      Alert.alert("Error", "Debes estar autenticado");
      return;
    }

    if (rating === 0) {
      Alert.alert("Error", "Selecciona una puntuación");
      return;
    }

    if (!comment.trim()) {
      Alert.alert("Error", "Escribe un comentario");
      return;
    }

    try {
      await createOpinionMutation.execute({
        id_usuario: userId,
        id_libro: bookId,
        puntuacion: rating,
        comentario: comment.trim(),
      });
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const renderStars = (rating: number, interactive = false, onPress?: (r: number) => void) => {
    return (
      <View style={styles.starsContainer}>
        {[1, 2, 3, 4, 5].map((star) => (
          <TouchableOpacity
            key={star}
            onPress={() => interactive && onPress?.(star)}
            disabled={!interactive}
          >
            <View
              style={[
                styles.starCircle,
                star <= rating && styles.starCircleActive,
              ]}
            >
              <Text style={styles.starText}>⭐</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  return (
    <LinearGradient
      colors={["#92e2dbff", "#FFECEC"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <StatusBar barStyle="light-content" />

      <View style={styles.header}>
        <Navbar />
      </View>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.bookSection}>
          <Image
            style={styles.bookCover}
            source={require("@/assets/images/Captura de pantalla 2025-11-19 a la(s) 5.05.03 p.m. 1.png")}
            contentFit="cover"
          />
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>15</Text>
              <Text style={styles.statLabel}>Libros</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>220k</Text>
              <Text style={styles.statLabel}>Seguidores</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>50</Text>
              <Text style={styles.statLabel}>seguidos</Text>
            </View>
          </View>

          <View style={styles.userInfo}>
            <Text style={styles.bookAuthor}>Juan_23</Text>
            <Text style={styles.userLevel}>Beginner Booker✓</Text>
            {renderStars(4)}
          </View>
        </View>
        <View style={styles.tabs}>
          {["Opiniones", "Libros", "Seguidores"].map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === tab && styles.tabActive]}
              onPress={() => setActiveTab(tab)}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === tab && styles.tabTextActive,
                ]}
              >
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={styles.bookDetails}>
          <Text style={styles.bookTitle}>
            La Casa en la Montaña - James Brown 2025
          </Text>
          <Text style={styles.bookDescription}>
            La familia Brown llega a Kansas buscando un nuevo rumbo para sus
            vidas, pero todo cambia con la aparición de Joe. Pronto deberán
            tomar decisiones drásticas y ubicar su nuevo hogar...
          </Text>
          <Text style={styles.language}>
            Language: <Text style={styles.languageValue}>Español</Text>
          </Text>
        </View>
        <View style={styles.reviewsSection}>
          {/* FORMULARIO PARA AGREGAR OPINIÓN */}
          <View style={styles.addCommentSection}>
            <Text style={styles.addCommentLabel}>Agregar mi opinión</Text>
            
            {/* Selector de puntuación */}
            <View style={styles.ratingContainer}>
              <Text style={styles.ratingLabel}>Puntuación:</Text>
              {renderStars(rating, true, setRating)}
              {rating > 0 && <Text style={styles.ratingText}>{rating} / 5</Text>}
            </View>

            {/* Input de comentario */}
            <TextInput
              style={styles.commentInput}
              placeholder="Escribe tu opinión sobre el libro..."
              placeholderTextColor="#999"
              value={comment}
              onChangeText={setComment}
              multiline
              editable={!createOpinionMutation.loading}
            />

            {/* Botón de envío */}
            <TouchableOpacity
              style={[
                styles.submitButton,
                (createOpinionMutation.loading || rating === 0) &&
                  styles.submitButtonDisabled,
              ]}
              onPress={handleSubmitOpinion}
              disabled={createOpinionMutation.loading || rating === 0}
            >
              {createOpinionMutation.loading ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <Text style={styles.submitButtonText}>Publicar opinión</Text>
              )}
            </TouchableOpacity>
          </View>

          {/* LISTA DE OPINIONES */}
          <Text style={styles.opinionsTitle}>
            Opiniones ({reviews.length})
          </Text>

          {loading ? (
            <ActivityIndicator size="large" color="#000" style={{ marginTop: 20 }} />
          ) : reviews.length === 0 ? (
            <Text style={styles.noOpinionsText}>
              No hay opiniones aún. ¡Sé el primero en opinar!
            </Text>
          ) : (
            reviews.map((review) => (
              <View key={review.id} style={styles.reviewCard}>
                <View style={styles.reviewHeader}>
                  <Image
                    style={styles.reviewAvatar}
                    source={{ uri: review.userAvatar }}
                  />
                  <View style={styles.reviewUserInfo}>
                    <Text style={styles.reviewUserName}>{review.userName}</Text>
                    <Text style={styles.reviewUserLevel}>
                      {review.userLevel}
                    </Text>
                    <View style={styles.reviewStars}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <View
                          key={star}
                          style={[
                            styles.reviewStarCircle,
                            star <= review.rating &&
                              styles.reviewStarCircleActive,
                          ]}
                        />
                      ))}
                    </View>
                  </View>
                  <Text style={styles.reviewDate}>{review.date}</Text>
                </View>
                <Text style={styles.reviewComment}>{review.comment}</Text>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    width: 200,
    marginTop: 30,
    padding: 30,
    gap: 8,
  },
  headerAvatar: {
    width: 35,
    height: 35,
    borderRadius: 18,
  },
  iconButton: {
    width: 35,
    height: 35,
    justifyContent: "center",
    alignItems: "center",
  },
  icon: {
    fontSize: 18,
  },
  searchInput: {
    flex: 1,
    height: 35,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    borderRadius: 18,
    paddingHorizontal: 15,
    fontSize: 13,
  },
  hamburger: {
    gap: 2.5,
  },
  line: {
    width: 18,
    height: 2,
    backgroundColor: "#000",
    borderRadius: 1,
  },
  content: {
    flex: 1,
  },
  bookSection: {
    alignItems: "center",
    paddingVertical: 20,
  },
  bookCover: {
    width: 120,
    height: 180,
    borderRadius: 12,
    marginBottom: 15,
  },
  statsRow: {
    flexDirection: "row",
    gap: 40,
    marginBottom: 15,
  },
  statItem: {
    alignItems: "center",
  },
  statNumber: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#000",
  },
  statLabel: {
    fontSize: 11,
    color: "#333",
  },
  userInfo: {
    alignItems: "center",
    marginBottom: 10,
  },
  bookAuthor: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#000",
    marginBottom: 4,
  },
  userLevel: {
    fontSize: 13,
    color: "#333",
    marginBottom: 8,
  },
  starsContainer: {
    flexDirection: "row",
    gap: 5,
  },
  starCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#EEE",
    justifyContent: "center",
    alignItems: "center",
  },
  starCircleActive: {
    backgroundColor: "#FFD700",
  },
  starText: {
    fontSize: 12,
  },
  bookmarkButton: {
    position: "absolute",
    top: 20,
    right: 20,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    width: 45,
    height: 45,
    borderRadius: 23,
    justifyContent: "center",
    alignItems: "center",
  },
  bookmarkIcon: {
    fontSize: 22,
  },
  tabs: {
    flexDirection: "row",
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: "center",
  },
  tabActive: {
    borderBottomWidth: 2,
    borderBottomColor: "#000",
  },
  tabText: {
    fontSize: 13,
    color: "#666",
  },
  tabTextActive: {
    color: "#000",
    fontWeight: "bold",
  },
  bookDetails: {
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    padding: 20,
    marginTop: 10,
  },
  bookTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#000",
    marginBottom: 10,
  },
  bookDescription: {
    fontSize: 14,
    color: "#333",
    lineHeight: 22,
    marginBottom: 10,
  },
  language: {
    fontSize: 13,
    color: "#666",
  },
  languageValue: {
    fontWeight: "bold",
    color: "#000",
  },
  reviewsSection: {
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    padding: 20,
    marginTop: 10,
  },
  reviewCard: {
    backgroundColor: "#FFF",
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  reviewHeader: {
    flexDirection: "row",
    marginBottom: 10,
  },
  reviewAvatar: {
    width: 45,
    height: 45,
    borderRadius: 23,
    marginRight: 12,
  },
  reviewUserInfo: {
    flex: 1,
  },
  reviewUserName: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#000",
    marginBottom: 2,
  },
  reviewUserLevel: {
    fontSize: 12,
    color: "#666",
    marginBottom: 5,
  },
  reviewStars: {
    flexDirection: "row",
    gap: 3,
  },
  reviewStarCircle: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#EEE",
  },
  reviewStarCircleActive: {
    backgroundColor: "#FFD700",
  },
  reviewDate: {
    fontSize: 11,
    color: "#999",
  },
  reviewComment: {
    fontSize: 14,
    color: "#333",
    fontStyle: "italic",
  },
  addCommentSection: {
    marginTop: 20,
    backgroundColor: "#FFF",
    padding: 15,
    borderRadius: 15,
    marginBottom: 20,
  },
  ratingContainer: {
    marginBottom: 15,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#EEE",
  },
  ratingLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000",
    marginBottom: 8,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#FFD700",
    marginTop: 8,
    textAlign: "center",
  },
  addCommentLabel: {
    fontSize: 14,
    color: "#666",
    marginBottom: 10,
    fontWeight: "600",
  },
  opinionsTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#000",
    marginBottom: 15,
    marginTop: 20,
  },
  noOpinionsText: {
    fontSize: 14,
    color: "#999",
    textAlign: "center",
    marginVertical: 20,
    fontStyle: "italic",
  },
  commentInput: {
    backgroundColor: "#FFF",
    borderRadius: 10,
    padding: 15,
    minHeight: 80,
    fontSize: 14,
    borderWidth: 1,
    borderColor: "#DDD",
    marginBottom: 15,
    textAlignVertical: "top",
  },
  submitButton: {
    backgroundColor: "#000",
    paddingVertical: 12,
    borderRadius: 25,
    alignItems: "center",
  },
  submitButtonDisabled: {
    backgroundColor: "#CCC",
    opacity: 0.6,
  },
  submitButtonText: {
    color: "#FFF",
    fontSize: 15,
    fontWeight: "bold",
  },
});
