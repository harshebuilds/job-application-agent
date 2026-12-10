from langchain_ollama import ChatOllama

llm = ChatOllama(model="qwen3:8b", temperature=1)

response = llm.invoke("In one sentence, what is a job description?")

print(type(response))
print(response.content)