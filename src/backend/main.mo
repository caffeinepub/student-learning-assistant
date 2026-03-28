import OutCall "http-outcalls/outcall";
import Text "mo:core/Text";
import List "mo:core/List";

actor {
  type Message = {
    role : Text;
    content : Text;
  };

  type Conversation = {
    subject : Text;
    messages : [Message];
  };

  func formatMessages(messages : [Message]) : Text {
    let formattedMessages = List.empty<Text>();
    for (message in messages.values()) {
      let role = message.role.trim(#char ' ');
      let content = message.content.trim(#char ' ');
      let formatted = switch (role) {
        case ("user") { "\nStudent: " # content };
        case("assistant") { "\nTutor: " # content };
        case(_) { "\n" # role # ": " # content };
      };
      formattedMessages.add(formatted);
    };
    formattedMessages.toArray().values().join("");
  };

  func buildPrompt(conversation : Conversation) : Text {
    let systemPrompt = "You are an AI tutor for school-age students. Be encouraging, use simple language, give step-by-step explanations, praise good questions, and tailor responses to the subject: " # conversation.subject # ".";
    let formattedMessages = formatMessages(conversation.messages);
    systemPrompt # formattedMessages;
  };

  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  public shared ({ caller }) func askQuestion(_subject : Text, messages : [Message]) : async Text {
    let conversation : Conversation = {
      subject = _subject;
      messages;
    };
    let prompt = buildPrompt(conversation);

    let apiUrl = "https://api-inference.cloud/completions";
    let requestBody = "{ \"model\": \"mistral:instruct\", \"prompt\": \" " # prompt # " \" } ";
    let apiResponse = await OutCall.httpPostRequest(apiUrl, [], requestBody, transform);

    apiResponse;
  };
};
