import React, { useState, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';

export default function HabitsScreen() {
  const [messages, setMessages] = useState([
    { id: '1', text: "Welcome back! 👋 I am your AI Habit Coach. What goal are we crushing today?", sender: 'ai' }
  ]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const flatListRef = useRef();

  const sendMessage = async () => {
    if (inputText.trim() === "") return;

    const userMessage = { id: Date.now().toString(), text: inputText, sender: 'user' };
    setMessages((prevMessages) => [...prevMessages, userMessage]);
    setInputText(""); 
    setIsTyping(true);
    const apiKey = "AIzaSyB4EOpMLBnky88dupGFypPx0lZxwVeO_YM"; 
    const prompt = `Act as an expert Habit Coach. The user says: "${userMessage.text}". Give a short, highly motivating, and practical response in 2-3 sentences.`;

    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST', 
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      });
      
      const data = await response.json();

      if (data.error) {
        console.error("GOOGLE API ERROR:", data.error.message);
        throw new Error(data.error.message);
      }

      if (data.candidates && data.candidates[0].content.parts[0].text) {
        const aiText = data.candidates[0].content.parts[0].text.trim();
        const aiMessage = { id: (Date.now() + 1).toString(), text: aiText, sender: 'ai' };
        setMessages((prevMessages) => [...prevMessages, aiMessage]);
      } else {
        throw new Error("Received an empty response from Google.");
      }
    } catch (error) {
      console.error("Chatbot Error:", error);
      const errorMessage = { id: (Date.now() + 1).toString(), text: `⚠️ Error: ${error.message}`, sender: 'ai' };
      setMessages((prevMessages) => [...prevMessages, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const renderMessage = ({ item }) => {
    const isUser = item.sender === 'user';
    return (
      <View style={[styles.messageBubble, isUser ? styles.userBubble : styles.aiBubble]}>
        <Text style={[styles.messageText, isUser ? styles.userText : styles.aiText]}>
          {item.text}
        </Text>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <View style={styles.headerContainer}>
        <Text style={styles.title}>AI Coach Dashboard</Text>
        <Text style={styles.subtitle}>Powered by Gemini 2.5 ✨</Text>
      </View>

      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        contentContainerStyle={styles.chatContainer}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
      />

      {isTyping && (
        <View style={styles.typingIndicator}>
          <ActivityIndicator size="small" color="#2563EB" />
          <Text style={styles.typingText}>Coach is typing...</Text>
        </View>
      )}

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.inputField}
          placeholder="Ask for advice or motivation..."
          placeholderTextColor="#94A3B8"
          value={inputText}
          onChangeText={setInputText}
          onSubmitEditing={sendMessage}
        />
        <TouchableOpacity style={styles.sendBtn} onPress={sendMessage}>
          <Text style={styles.sendBtnText}>Send</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  headerContainer: { padding: 20, paddingTop: 40, backgroundColor: '#fff', borderBottomWidth: 1, borderColor: '#E2E8F0', alignItems: 'center', elevation: 2 },
  title: { fontSize: 22, fontWeight: 'bold', color: '#0F172A' },
  subtitle: { fontSize: 14, color: '#6366F1', marginTop: 4, fontWeight: '600' },
  chatContainer: { padding: 20, paddingBottom: 10 },
  messageBubble: { maxWidth: '80%', padding: 15, borderRadius: 20, marginBottom: 15 },
  userBubble: { backgroundColor: '#2563EB', alignSelf: 'flex-end', borderBottomRightRadius: 5 },
  aiBubble: { backgroundColor: '#E0F2FE', alignSelf: 'flex-start', borderBottomLeftRadius: 5 },
  messageText: { fontSize: 16, lineHeight: 22 },
  userText: { color: '#FFFFFF' },
  aiText: { color: '#0F172A' },
  typingIndicator: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 10 },
  typingText: { marginLeft: 10, color: '#64748B', fontStyle: 'italic' },
  inputContainer: { flexDirection: 'row', padding: 15, backgroundColor: '#fff', borderTopWidth: 1, borderColor: '#E2E8F0', alignItems: 'center' },
  inputField: { flex: 1, backgroundColor: '#F1F5F9', paddingHorizontal: 15, paddingVertical: 12, borderRadius: 25, fontSize: 16, color: '#1E293B', marginRight: 10 },
  sendBtn: { backgroundColor: '#10B981', paddingVertical: 12, paddingHorizontal: 20, borderRadius: 25, justifyContent: 'center', alignItems: 'center' },
  sendBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 }
});