import { StyleSheet, View, Image, Text, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Navbar from "../../components/navbar";
import { useState, useEffect, useCallback } from "react";
import { Link, Href, useFocusEffect } from "expo-router";
import { authService } from "@/services/authService";
import { bookService } from "@/services/bookService";

interface Book {
  id: string;
  title: string;
  author: string;
  description: string;
  coverUrl: string;
  rating: number;
  genre: string;
  language: string;
  publicationDate: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export default function Index() {
  const [username, setUsername] = useState<string | null>(null);
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(false);
  const [ratings, setRatings] = useState<{ [key: string]: number }>({});

  // Cargar usuario actual
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const user = await authService.getCurrentUser();
        if (mounted && user && (user.username || user.name || user.email)) {
          setUsername(user.username ?? user.name ?? user.email ?? null);
        }
      } catch (e) {
        console.warn('No se pudo obtener el usuario actual', e);
      }
    })();
    return () => { mounted = false };
  }, []);

  // Cargar libros de la BD
  const loadBooks = useCallback(async () => {
    try {
      setLoading(true);
      const booksData = await bookService.getBooks();
      setBooks(booksData || []);
    } catch (error) {
      console.error('Error cargando libros:', error);
      Alert.alert('Error', 'No se pudieron cargar los libros');
    } finally {
      setLoading(false);
    }
  }, []);

  // Cargar libros cuando la vista recibe foco
  useFocusEffect(
    useCallback(() => {
      loadBooks();
    }, [loadBooks])
  );

  return (
    <LinearGradient colors={["#92e2dbff", "#FFECEC"]} style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Navbar />
        </View>
        <View style={styles.body}>
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#000" />
              <Text style={styles.loadingText}>Cargando libros...</Text>
            </View>
          ) : books.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>Sin libros. Agrega uno</Text>
            </View>
          ) : (
            books.map((b) => (
              <View key={b.id} style={styles.bookCard}>
                {b.coverUrl ? (
                  <Image style={styles.publicacion} source={{ uri: b.coverUrl }} />
                ) : (
                  <View style={[styles.publicacion, styles.placeholderImage]}>
                    <Text style={styles.bookTitle}>📚</Text>
                  </View>
                )}
                <Text style={styles.bookTitle}>{b.title}</Text>
                <Text style={styles.bookAuthor}>Por {b.author}</Text>
                <Text style={styles.bookDescription}>{b.description}</Text>
                <Text style={styles.idioma}>Idioma: {b.language}</Text>
                <Text style={styles.year}>Año: {new Date(b.publicationDate).getFullYear()}</Text>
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
    padding: 20,
    paddingTop: 50,
  },
  header: {
    width: 200,
    marginBottom: 40,
  },
  body: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 30,
    gap: 15,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
  },
  headerform: {
    gap: 15,
    flexDirection: "row",
  },
  user: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  username: {
    fontSize: 22,
    color: "#b5eeebff",
    fontWeight: "bold",
  },
  publicacionesTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#000",
    marginBottom: 15,
    marginTop: 10,
  },
  loadingContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 14,
    color: "#666",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: "#999",
    textAlign: "center",
  },
  bookCard: {
    borderBottomWidth: 1,
    borderBottomColor: "#EEE",
    paddingBottom: 20,
    marginBottom: 20,
  },
  publicacion: {
    width: 250,
    height: 300,
    alignSelf: "center",
    borderRadius: 12,
    marginBottom: 15,
  },
  placeholderImage: {
    backgroundColor: "#EEE",
    justifyContent: "center",
    alignItems: "center",
  },
  bookTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#000",
    marginBottom: 5,
  },
  bookAuthor: {
    fontSize: 14,
    color: "#666",
    fontStyle: "italic",
    marginBottom: 10,
  },
  etiqueta: {
    gap: 5,
    flexDirection: "row",
  },
  genreTag: {
    backgroundColor: "#f0f0f0",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    fontSize: 12,
    color: "#333",
  },
  bestsellerBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  bestsellerText: {
    color: "#FFF",
    fontSize: 12,
    fontWeight: "bold",
  },
  stars: {
    flexDirection: "row",
    marginVertical: 8,
  },
  star: {
    fontSize: 22,
    color: "#d12d27ff",
    marginHorizontal: 2,
  },
  strellas: {
    fontSize: 18,
    color: "#ddd",
    marginHorizontal: 2,
  },
  starActive: {
    color: "#FFD700",
  },
  bookDescription: {
    fontSize: 14,
    color: "#555",
    lineHeight: 20,
    marginVertical: 10,
  },
  idioma: {
    fontWeight: "600",
    fontSize: 14,
    color: "#333",
    marginTop: 8,
  },
  year: {
    fontSize: 12,
    color: "#999",
    fontStyle: "italic",
    marginTop: 8,
  },
  viewOpinionsButton: {
    color: "#0066cc",
    fontSize: 14,
    fontWeight: "bold",
    marginTop: 12,
    padding: 10,
    backgroundColor: "#f0f7ff",
    borderRadius: 8,
    textAlign: "center",
  },
});
