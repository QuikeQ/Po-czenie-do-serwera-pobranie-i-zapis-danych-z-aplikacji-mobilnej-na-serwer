import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  Button,
  FlatList,
  ActivityIndicator,
  SafeAreaView,
  Keyboard,
  Alert
} from 'react-native';

const API_URL = 'https://jsonplaceholder.typicode.com/posts';

export default function App() {
  // Stany dla listy i obsługi API
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Stany dla formularza
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [userId, setUserId] = useState('');
  const [isSending, setIsSending] = useState(false);

  // Część A: Pobieranie danych z serwera po uruchomieniu aplikacji
  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(API_URL);
      
      if (!response.ok) {
        throw new Error(`Błąd serwera: ${response.status}`);
      }
      
      const data = await response.json();
      setPosts(data);
    } catch (err) {
      setError(err.message || 'Wystąpił nieoczekiwany błąd sieci.');
    } finally {
      setIsLoading(false);
    }
  };

  // Część B: Wysyłanie danych na serwer
  const handleCreatePost = async () => {
    // Walidacja pól formularza
    if (!title.trim() || !body.trim() || !userId.trim()) {
      Alert.alert('Błąd', 'Wszystkie pola formularza muszą być wypełnione!');
      return;
    }

    setIsSending(true);
    Keyboard.dismiss(); // Schowaj klawiaturę

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-type': 'application/json; charset=UTF-8',
        },
        body: JSON.stringify({
          title: title,
          body: body,
          userId: parseInt(userId, 10),
        }),
      });

      if (!response.ok) {
        throw new Error(`Nie udało się wysłać posta. Status: ${response.status}`);
      }

      const newPost = await response.json();

      // Wyświetlenie odpowiedzi serwera i komunikatu o sukcesie
      Alert.alert(
        'Sukces!',
        `Post został wysłany pomyślnie.\n\nOdpowiedź serwera (ID nowego posta): ${newPost.id}`,
        [{ text: 'OK' }]
      );

      // Opcjonalnie: Dodanie nowego posta na początek lokalnej listy, 
      // aby użytkownik od razu zobaczył efekt w interfejsie
      setPosts((prevPosts) => [newPost, ...prevPosts]);

      // Czyszczenie formularza
      setTitle('');
      setBody('');
      setUserId('');

    } catch (err) {
      Alert.alert('Błąd wysyłania', err.message || 'Brak połączenia z internetem.');
    } finally {
      setIsSending(false);
    }
  };

  // Render pojedynczego elementu listy
  const renderPostItem = ({ item }) => (
    <View style={styles.postCard}>
      <Text style={styles.postHeader}>ID: {item.id} | User ID: {item.userId}</Text>
      <Text style={styles.postTitle}>{item.title}</Text>
      <Text style={styles.postBody}>{item.body}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.mainTitle}>Zadanie: REST API Integration</Text>

      {/* SEKCJA FORMULARZA (GÓRA) */}
      <View style={styles.formContainer}>
        <Text style={styles.sectionTitle}>Dodaj nowy post</Text>
        
        <TextInput
          style={styles.input}
          placeholder="Tytuł posta (title)"
          value={title}
          onChangeText={setTitle}
        />
        
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Treść posta (body)"
          value={body}
          onChangeText={setBody}
          multiline
          numberOfLines={3}
        />
        
        <TextInput
          style={styles.input}
          placeholder="ID Użytkownika (userId) - tylko cyfry"
          value={userId}
          onChangeText={setUserId}
          keyboardType="numeric"
        />

        <Button
          title={isSending ? "Wysyłanie..." : "Wyślij"}
          onPress={handleCreatePost}
          disabled={isSending}
        />
      </View>

      <Divider />

      {/* SEKCJA LISTY (DÓŁ) */}
      <View style={styles.listContainer}>
        <Text style={styles.sectionTitle}>Lista postów z API</Text>

        {isLoading ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color="#0000ff" />
            <Text style={styles.infoText}>Ładowanie danych z serwera...</Text>
          </View>
        ) : error ? (
          <View style={styles.centerContainer}>
            <Text style={styles.errorText}>Wystąpił błąd: {error}</Text>
            <Button title="Spróbuj ponownie" onPress={fetchPosts} />
          </View>
        ) : (
          <FlatList
            data={posts}
            keyExtractor={(item, index) => item.id ? item.id.toString() : index.toString()}
            renderItem={renderPostItem}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={<Text style={styles.infoText}>Brak postów do wyświetlenia.</Text>}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

// Prosty komponent rozdzielający sekcje wizualnie
const Divider = () => <View style={styles.divider} />;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingTop: 10,
  },
  mainTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 10,
    color: '#333',
  },
  formContainer: {
    backgroundColor: '#fff',
    padding: 15,
    marginHorizontal: 15,
    borderRadius: 8,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#444',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    padding: 10,
    marginBottom: 10,
    backgroundColor: '#fafafa',
  },
  textArea: {
    height: 60,
    textAlignVertical: 'top',
  },
  divider: {
    height: 1,
    backgroundColor: '#ddd',
    marginVertical: 15,
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: 15,
  },
  listContent: {
    paddingBottom: 20,
  },
  postCard: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
    elevation: 1,
  },
  postHeader: {
    fontSize: 11,
    color: '#888',
    marginBottom: 4,
  },
  postTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#222',
    marginBottom: 6,
  },
  postBody: {
    fontSize: 14,
    color: '#555',
    lineHeight: 20,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  infoText: {
    marginTop: 10,
    color: '#666',
    fontSize: 16,
  },
  errorText: {
    color: 'red',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 15,
  },
});