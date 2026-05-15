import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  FlatList, 
  TextInput, 
  Button, 
  ActivityIndicator, 
  Alert,
  ScrollView
} from 'react-native';

export default function App() {
  const [posty, setPosty] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [tytul, setTytul] = useState('');
  const [tresc, setTresc] = useState('');
  const [uzytkownikId, setUzytkownikId] = useState('');

  useEffect(() => {
    pobierzDane();
  }, []);

  const pobierzDane = async () => {
    try {
      setLoading(true);
      const response = await fetch('https://jsonplaceholder.typicode.com/posts');
      
      if (response.ok) {
        const json = await response.json();
        setPosty(json);
      } else {
        setError('Błąd odpowiedzi serwera: ' + response.status);
      }
    } catch (e) {
      setError('Błąd połączenia z siecią');
    } finally {
      setLoading(false);
    }
  };

  const wyslijPost = async () => {
    if (!tytul || !tresc || !uzytkownikId) {
      Alert.alert('Uwaga', 'Wypełnij wszystkie pola!');
      return;
    }

    try {
      const response = await fetch('https://jsonplaceholder.typicode.com/posts', {
        method: 'POST',
        body: JSON.stringify({
          title: tytul,
          body: tresc,
          userId: Number(uzytkownikId),
        }),
        headers: {
          'Content-type': 'application/json; charset=UTF-8',
        },
      });

      if (response.ok) {
        const wynik = await response.json();
        Alert.alert('Sukces', 'Dodano post! ID: ' + wynik.id);
        
        setTytul('');
        setTresc('');
        setUzytkownikId('');
      } else {
        Alert.alert('Błąd', 'Nie udało się wysłać danych');
      }
    } catch (e) {
      Alert.alert('Błąd', 'Brak połączenia z serwerem');
    }
  };

  const renderItem = ({ item }) => (
    <View style={styles.item}>
      <Text style={styles.itemId}>ID: {item.id}</Text>
      <Text style={styles.title}>{item.title}</Text>
      <Text>{item.body}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Moja Aplikacja API</Text>

      {/* Formularz B */}
      <View style={styles.form}>
        <Text style={styles.label}>Nowy wpis:</Text>
        <TextInput 
          style={styles.input} 
          placeholder="Tytuł" 
          value={tytul} 
          onChangeText={setTytul} 
        />
        <TextInput 
          style={styles.input} 
          placeholder="Treść" 
          value={tresc} 
          onChangeText={setTresc} 
        />
        <TextInput 
          style={styles.input} 
          placeholder="User ID" 
          value={uzytkownikId} 
          onChangeText={setUzytkownikId} 
          keyboardType="numeric"
        />
        <Button title="Wyślij" onPress={wyslijPost} />
      </View>

      {/* Lista danych A */}
      <Text style={styles.label}>Lista postów:</Text>
      
      {loading ? (
        <ActivityIndicator size="large" />
      ) : error ? (
        <Text style={{color: 'red'}}>{error}</Text>
      ) : (
        <FlatList
          data={posty}
          keyExtractor={item => item.id.toString()}
          renderItem={renderItem}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 50,
    paddingHorizontal: 20,
    backgroundColor: '#fff',
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  form: {
    padding: 15,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    marginBottom: 20,
  },
  label: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 8,
    marginBottom: 10,
    borderRadius: 5,
  },
  item: {
    backgroundColor: '#f9f9f9',
    padding: 15,
    marginVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  itemId: {
    fontSize: 10,
    color: 'gray',
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});