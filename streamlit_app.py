import streamlit as st
import uuid
from agent.agent import run_agent_session

# Page config
st.set_page_config(page_title="Clinic Agent", page_icon="💊", layout="centered")

st.title("👨‍⚕️ AI Medical Assistant")
st.markdown("Welcome to the Clinic App! Ask me about doctor slots, book appointments, or check your medical history.")

# Initialize session state for messages and session ID
if "session_id" not in st.session_state:
    st.session_state.session_id = str(uuid.uuid4())

if "messages" not in st.session_state:
    st.session_state.messages = []
    # Add a greeting message
    st.session_state.messages.append(
        {"role": "assistant", "content": "Hello! How can I help you today? Ask me about appointments or medical history."}
    )

# Display chat messages from history on app rerun
for message in st.session_state.messages:
    with st.chat_message(message["role"]):
        st.markdown(message["content"])

# Accept user input
if prompt := st.chat_input("Enter your request..."):
    # Add user message to chat history
    st.session_state.messages.append({"role": "user", "content": prompt})
    
    # Display user message in chat message container
    with st.chat_message("user"):
        st.markdown(prompt)

    # Display assistant response in chat message container
    with st.chat_message("assistant"):
        with st.spinner("Thinking..."):
            try:
                response = run_agent_session(prompt, st.session_state.session_id)
            except Exception as e:
                response = f"An error occurred: {e}"
        
        st.markdown(response)
        
    # Add assistant response to chat history
    st.session_state.messages.append({"role": "assistant", "content": response})
