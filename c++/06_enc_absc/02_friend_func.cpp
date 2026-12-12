#include<iostream>
using namespace std;

class Divy{
	private:
		int money = 10;
	public:
		friend void roshan(Divy D);
};

void roshan(Divy D){
	cout<<"roshan your money :"<<D.money;
}

int main()
{
	
	Divy ob;
	roshan(ob);
	
	return 0;
}
