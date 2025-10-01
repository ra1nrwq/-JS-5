import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Picker } from "@react-native-picker/picker";

export default function ShoppingListScreen() {
  const [text, setText] = useState("");
  const [quantity, setQuantity] = useState("");
  const [category, setCategory] = useState("Продукты");
  const [list, setList] = useState<any[]>([]);

  // Загружаем список при старте
  useEffect(() => {
    loadList();
  }, []);

  // Сохраняем при изменении
  useEffect(() => {
    saveList(list);
  }, [list]);

  const saveList = async (data: any[]) => {
    try {
      await AsyncStorage.setItem("shoppingList", JSON.stringify(data));
    } catch (e) {
      console.log("Ошибка сохранения", e);
    }
  };

  const loadList = async () => {
    try {
      const data = await AsyncStorage.getItem("shoppingList");
      if (data) setList(JSON.parse(data));
    } catch (e) {
      console.log("Ошибка загрузки", e);
    }
  };

  const addItem = () => {
    if (text.trim() === "") return;
    setList((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        title: text,
        quantity: quantity || "1",
        category,
        bought: false,
      },
    ]);
    setText("");
    setQuantity("");
  };

  const toggleBought = (id: string) => {
    setList((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, bought: !item.bought } : item
      )
    );
  };

  const deleteItem = (id: string) => {
    setList((prev) => prev.filter((item) => item.id !== id));
  };

  const clearList = () => {
    setList([]);
  };

  const renderItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.item}
      onPress={() => toggleBought(item.id)}
    >
      <View style={{ flex: 1 }}>
        <Text style={[styles.text, item.bought && styles.bought]}>
          {item.title} — {item.quantity}
        </Text>
        <Text style={styles.category}>{item.category}</Text>
      </View>
      <Button title="🗑️" onPress={() => deleteItem(item.id)} />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🛒 Список покупок</Text>

      <View style={styles.inputContainer}>
        <TextInput
          style={[styles.input, { flex: 2 }]}
          placeholder="Название..."
          value={text}
          onChangeText={setText}
        />
        <TextInput
          style={[styles.input, { flex: 1 }]}
          placeholder="Кол-во"
          keyboardType="numeric"
          value={quantity}
          onChangeText={setQuantity}
        />
      </View>

      <Picker
        selectedValue={category}
        style={styles.picker}
        onValueChange={(value) => setCategory(value)}
      >
        <Picker.Item label="Продукты" value="Продукты" />
        <Picker.Item label="Бытовое" value="Бытовое" />
        <Picker.Item label="Техника" value="Техника" />
      </Picker>

      <View style={styles.buttons}>
        <Button title="Добавить" onPress={addItem} />
        <Button title="Очистить" color="red" onPress={clearList} />
      </View>

      <FlatList
        data={list}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, marginTop: 40 },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 15, textAlign: "center" },
  inputContainer: { flexDirection: "row", marginBottom: 10 },
  input: {
    borderWidth: 1,
    borderColor: "#aaa",
    borderRadius: 5,
    paddingHorizontal: 10,
    marginRight: 5,
  },
  picker: { marginVertical: 10 },
  buttons: { flexDirection: "row", justifyContent: "space-between", marginBottom: 15 },
  item: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 12,
    backgroundColor: "white",
    borderRadius: 5,
    marginBottom: 8,
  },
  text: { fontSize: 16 },
  bought: { textDecorationLine: "line-through", color: "gray" },
  category: { fontSize: 12, color: "blue" },
});
