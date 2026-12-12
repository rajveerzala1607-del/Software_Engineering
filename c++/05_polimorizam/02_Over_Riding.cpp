#include<iostream>
using namespace std;


	class Perent{
		public:
			void display(){
				cout<<"\nthis is  Pernet function";
			}
	
	};
	 
	 class child : public Perent{
	 	
	 	public: 
	 		void display(){
	 			cout<<"\nchild function";	 			
			 }	
	 };

int main(){
	
	child obj;
	obj.display();
	obj.display();
	
	obj.Perent::display();
	
//	child user;
//	user.display();
	

	return 0;
}
